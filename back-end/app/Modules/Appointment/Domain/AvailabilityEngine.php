<?php

namespace App\Modules\Appointment\Domain;

use App\Modules\Appointment\Enums\AvailabilityUnavailableReason;
use DateTimeImmutable;
use DateTimeZone;

/**
 * Pure availability calculation for the clinic-wide schedule.
 *
 * The engine knows nothing about the database. All schedule rules, capacity
 * and already-booked intervals are passed in, which keeps slot generation
 * deterministic and unit-testable.
 */
final class AvailabilityEngine
{
    /**
     * @param  array{
     *     requested_date: string,
     *     today: string,
     *     current_time: string,
     *     working_hours: array<int, array{start_time: string, end_time: string}>,
     *     blocked_intervals?: array<int, array{start_time: string, end_time: string}>,
     *     booked_intervals?: array<int, array{start_time: string, end_time: string}>,
     *     cart_intervals?: array<int, array{start_time: string, end_time: string}>,
     *     capacity: int,
     *     slot_duration_minutes: int,
     *     duration_minutes?: int|null,
     *     buffer_minutes?: int,
     *     booking_window_days: int,
     *     is_closed_day?: bool,
     *     allow_past_slots?: bool
     * }  $input
     */
    public function compute(array $input): AvailabilityResult
    {
        $requestedDate = $input['requested_date'];
        $today = $input['today'];
        $bookingWindowDays = max(0, (int) $input['booking_window_days']);

        if ($requestedDate < $today) {
            return AvailabilityResult::unavailable(AvailabilityUnavailableReason::PastDate);
        }

        $maxDate = self::addDays($today, $bookingWindowDays);
        if ($requestedDate > $maxDate) {
            return AvailabilityResult::unavailable(AvailabilityUnavailableReason::BookingWindowExceeded);
        }

        if ((bool) ($input['is_closed_day'] ?? false)) {
            return AvailabilityResult::unavailable(AvailabilityUnavailableReason::ClosedDay);
        }

        $workingHours = self::normalizeIntervals($input['working_hours'] ?? []);
        if ($workingHours === []) {
            return AvailabilityResult::unavailable(AvailabilityUnavailableReason::NoWorkingHours);
        }

        $capacity = (int) $input['capacity'];
        if ($capacity <= 0) {
            return AvailabilityResult::unavailable(AvailabilityUnavailableReason::NoActivePersonnel);
        }

        $slotDuration = max(1, (int) $input['slot_duration_minutes']);
        $duration = max(1, (int) ($input['duration_minutes'] ?? $slotDuration));
        $buffer = max(0, (int) ($input['buffer_minutes'] ?? 0));

        $blocked = self::normalizeIntervals($input['blocked_intervals'] ?? []);

        $booked = array_merge(
            self::normalizeIntervals($input['booked_intervals'] ?? []),
            self::normalizeIntervals($input['cart_intervals'] ?? []),
        );
        $effectiveBooked = array_map(
            static fn (array $interval): array => [
                'start' => $interval['start'],
                'end' => $interval['end'] + $buffer,
            ],
            $booked,
        );

        // If there are candidates on the grid but every one is covered by a
        // clinic block, the whole day is blocked rather than merely full.
        $anyCandidate = false;
        $anyUnblocked = false;
        foreach ($workingHours as $working) {
            for ($start = $working['start']; $start + $duration <= $working['end']; $start += $slotDuration) {
                $anyCandidate = true;
                if (! self::overlapsAny($start, $start + $duration, $blocked)) {
                    $anyUnblocked = true;
                    break 2;
                }
            }
        }

        if ($anyCandidate && ! $anyUnblocked) {
            return AvailabilityResult::unavailable(AvailabilityUnavailableReason::Blocked);
        }

        $currentTime = TimeOfDay::normalize($input['current_time']) ?? '00:00';
        $isToday = $requestedDate === $today;
        $filterPastSlots = $isToday && ! (bool) ($input['allow_past_slots'] ?? false);

        $slots = [];

        foreach ($workingHours as $working) {
            $current = $working['start'];

            while ($current + $duration <= $working['end']) {
                $candidateEnd = $current + $duration;

                if (self::overlapsAny($current, $candidateEnd, $blocked)) {
                    $current += $slotDuration;

                    continue;
                }

                $overlappingEnds = [];

                foreach ($effectiveBooked as $booking) {
                    if ($current < $booking['end'] && $booking['start'] < $candidateEnd) {
                        $overlappingEnds[] = $booking['end'];
                    }
                }

                if (count($overlappingEnds) >= $capacity) {
                    // Advance to the first grid position where capacity frees up.
                    $next = min($overlappingEnds);
                    $steps = max(1, (int) ceil(($next - $working['start']) / $slotDuration));
                    $current = $working['start'] + ($steps * $slotDuration);

                    continue;
                }

                if ($filterPastSlots && TimeOfDay::fromMinutes($current) <= $currentTime) {
                    $current += $slotDuration;

                    continue;
                }

                $slots[] = [
                    'start_time' => TimeOfDay::fromMinutes($current),
                    'end_time' => TimeOfDay::fromMinutes($candidateEnd),
                ];

                $current += $slotDuration;
            }
        }

        if ($slots === []) {
            return AvailabilityResult::unavailable(AvailabilityUnavailableReason::SlotUnavailable);
        }

        return AvailabilityResult::available($slots);
    }

    /**
     * @param  array<int, array{start_time: string, end_time: string}>  $intervals
     * @return array<int, array{start: int, end: int}>
     */
    private static function normalizeIntervals(array $intervals): array
    {
        $normalized = [];

        foreach ($intervals as $interval) {
            $start = TimeOfDay::normalize($interval['start_time'] ?? null);
            $end = TimeOfDay::normalize($interval['end_time'] ?? null);

            if ($start === null || $end === null) {
                continue;
            }

            $startMinutes = TimeOfDay::toMinutes($start);
            $endMinutes = TimeOfDay::toMinutes($end);

            if ($endMinutes <= $startMinutes) {
                continue;
            }

            $normalized[] = ['start' => $startMinutes, 'end' => $endMinutes];
        }

        return $normalized;
    }

    /**
     * @param  array<int, array{start: int, end: int}>  $intervals
     */
    private static function overlapsAny(int $start, int $end, array $intervals): bool
    {
        foreach ($intervals as $interval) {
            if (TimeOfDay::overlaps($start, $end, $interval['start'], $interval['end'])) {
                return true;
            }
        }

        return false;
    }

    private static function addDays(string $date, int $days): string
    {
        $base = DateTimeImmutable::createFromFormat('!Y-m-d', $date, new DateTimeZone('UTC'));

        if ($base === false) {
            return $date;
        }

        return $base->modify("+{$days} days")->format('Y-m-d');
    }
}
