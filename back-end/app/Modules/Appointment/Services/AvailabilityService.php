<?php

namespace App\Modules\Appointment\Services;

use App\Modules\Appointment\Domain\AvailabilityEngine;
use App\Modules\Appointment\Domain\AvailabilityResult;
use App\Modules\Appointment\Domain\ServiceLinePersonnelType;
use App\Modules\Appointment\Domain\TimeOfDay;
use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Scheduling\Models\Holiday;
use App\Modules\Scheduling\Models\WorkingHour;
use App\Modules\Service\Models\ServiceLine;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Support\Carbon;

/**
 * Loads clinic-wide schedule, capacity and bookings from the database and
 * feeds them into the pure AvailabilityEngine.
 */
class AvailabilityService
{
    public function __construct(
        private readonly AvailabilityEngine $engine,
        private readonly SettingsRepository $settings,
    ) {}

    /**
     * @param  array<int, array{start_time: string, end_time: string}>  $cartIntervals
     */
    public function getAvailableSlots(
        int $serviceLineId,
        string $date,
        ?int $durationMinutes = null,
        bool $allowPastSlots = false,
        array $cartIntervals = [],
        ?int $operatorId = null,
        ?int $excludeAppointmentId = null,
    ): AvailabilityResult {
        $settings = $this->settings->operational();
        $timezone = $settings->timezone;
        $now = now($timezone);

        $line = ServiceLine::query()->findOrFail($serviceLineId);
        $mappedType = ServiceLinePersonnelType::forSlug($line->slug);

        [$capacity, $bookedIntervals] = $this->resolveCapacityAndBookings(
            $line,
            $mappedType,
            $date,
            $operatorId,
            $excludeAppointmentId,
        );

        $localDate = Carbon::parse($date, $timezone);
        $persianWeekday = ($localDate->dayOfWeek + 1) % 7;

        $workingHours = WorkingHour::query()
            ->with('breaks')
            ->whereNull('expert_id')
            ->where('weekday', $persianWeekday)
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get();

        $workingIntervals = [];
        $blockedIntervals = [];

        foreach ($workingHours as $workingHour) {
            $start = TimeOfDay::normalize($workingHour->start_time);
            $end = TimeOfDay::normalize($workingHour->end_time);

            if ($start === null || $end === null || $start >= $end) {
                continue;
            }

            $workingIntervals[] = ['start_time' => $start, 'end_time' => $end];

            foreach ($workingHour->breaks as $break) {
                $breakStart = TimeOfDay::normalize($break->start_time);
                $breakEnd = TimeOfDay::normalize($break->end_time);

                if ($breakStart !== null && $breakEnd !== null && $breakStart < $breakEnd) {
                    $blockedIntervals[] = ['start_time' => $breakStart, 'end_time' => $breakEnd];
                }
            }
        }

        $isClosedDay = false;
        $holidays = Holiday::query()
            ->whereNull('expert_id')
            ->whereDate('date', $date)
            ->get();

        foreach ($holidays as $holiday) {
            $kind = $holiday->kind ?? 'holiday';

            if ($kind === 'holiday' || $holiday->is_full_day) {
                $isClosedDay = true;

                continue;
            }

            $blockStart = TimeOfDay::normalize($holiday->start_time);
            $blockEnd = TimeOfDay::normalize($holiday->end_time);

            if ($blockStart === null || $blockEnd === null || $blockStart >= $blockEnd) {
                $isClosedDay = true;

                continue;
            }

            $blockedIntervals[] = ['start_time' => $blockStart, 'end_time' => $blockEnd];
        }

        return $this->engine->compute([
            'requested_date' => $date,
            'today' => $now->toDateString(),
            'current_time' => $now->format('H:i'),
            'working_hours' => $workingIntervals,
            'blocked_intervals' => $blockedIntervals,
            'booked_intervals' => $bookedIntervals,
            'cart_intervals' => array_values($cartIntervals),
            'capacity' => $capacity,
            'slot_duration_minutes' => $settings->slotDurationMinutes,
            'duration_minutes' => $durationMinutes !== null && $durationMinutes > 0 ? $durationMinutes : null,
            'buffer_minutes' => $settings->bufferTimeMinutes,
            'booking_window_days' => $settings->bookingWindowDays,
            'is_closed_day' => $isClosedDay,
            'allow_past_slots' => $allowPastSlots,
        ]);
    }

    /**
     * True when another active appointment for the operator overlaps the
     * candidate interval (including the clinic buffer after each service).
     */
    public function operatorHasOverlap(
        int $operatorId,
        string $date,
        string $startTime,
        string $endTime,
        ?int $excludeAppointmentId = null,
    ): bool {
        $buffer = $this->settings->operational()->bufferTimeMinutes;

        $candidateStart = TimeOfDay::toMinutes($startTime);
        $candidateEnd = TimeOfDay::toMinutes($endTime);

        $rows = Appointment::query()
            ->where('operator_id', $operatorId)
            ->whereDate('appointment_date', $date)
            ->where('status', AppointmentStatus::Booked->value)
            ->when(
                $excludeAppointmentId !== null,
                fn ($query) => $query->where($query->getModel()->getQualifiedKeyName(), '!=', $excludeAppointmentId),
            )
            ->get(['start_time', 'end_time']);

        foreach ($rows as $row) {
            $otherStart = TimeOfDay::normalize($row->start_time);
            $otherEnd = TimeOfDay::normalize($row->end_time);

            if ($otherStart === null || $otherEnd === null) {
                continue;
            }

            $rangeStart = TimeOfDay::toMinutes($otherStart);
            $rangeEnd = TimeOfDay::toMinutes($otherEnd) + $buffer;

            if (TimeOfDay::overlaps($candidateStart, $candidateEnd, $rangeStart, $rangeEnd)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return array{0: int, 1: array<int, array{start_time: string, end_time: string}>}
     */
    private function resolveCapacityAndBookings(
        ServiceLine $line,
        ?PersonnelType $mappedType,
        string $date,
        ?int $operatorId,
        ?int $excludeAppointmentId,
    ): array {
        $query = Appointment::query()
            ->whereDate('appointment_date', $date)
            ->where('status', AppointmentStatus::Booked->value)
            ->when(
                $excludeAppointmentId !== null,
                fn ($builder) => $builder->where($builder->getModel()->getQualifiedKeyName(), '!=', $excludeAppointmentId),
            );

        if ($operatorId !== null) {
            $operatorMatches = $mappedType !== null && Personnel::query()
                ->whereKey($operatorId)
                ->where('type', $mappedType->value)
                ->exists();

            if (! $operatorMatches) {
                $capacity = 0;
                $query->whereRaw('1 = 0');
            } else {
                $capacity = 1;
                $query->where('operator_id', $operatorId);
            }
        } else {
            if ($mappedType === null) {
                $capacity = 0;
                $query->whereRaw('1 = 0');
            } else {
                $capacity = Personnel::query()->where('type', $mappedType->value)->count();
                $lineIds = ServiceLine::query()
                    ->whereIn('slug', ServiceLinePersonnelType::slugsFor($mappedType))
                    ->pluck('id')
                    ->all();

                $query->where(function ($builder) use ($lineIds, $mappedType): void {
                    $builder->whereIn('service_line_id', $lineIds)
                        ->orWhereHas('operator', fn ($operatorQuery) => $operatorQuery->where('type', $mappedType->value));
                });
            }
        }

        $bookedIntervals = [];

        foreach ($query->get(['start_time', 'end_time']) as $appointment) {
            $start = TimeOfDay::normalize($appointment->start_time);
            $end = TimeOfDay::normalize($appointment->end_time);

            if ($start === null || $end === null || $start >= $end) {
                continue;
            }

            $bookedIntervals[] = ['start_time' => $start, 'end_time' => $end];
        }

        return [$capacity, $bookedIntervals];
    }
}
