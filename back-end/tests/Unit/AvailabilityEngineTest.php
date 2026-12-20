<?php

namespace Tests\Unit;

use App\Modules\Appointment\Domain\AvailabilityEngine;
use App\Modules\Appointment\Domain\AvailabilityResult;
use App\Modules\Appointment\Enums\AvailabilityUnavailableReason;
use PHPUnit\Framework\TestCase;

class AvailabilityEngineTest extends TestCase
{
    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function input(array $overrides = []): array
    {
        return array_replace([
            'requested_date' => '2026-12-22',
            'today' => '2026-12-20',
            'current_time' => '10:00',
            'working_hours' => [
                ['start_time' => '09:00', 'end_time' => '11:00'],
            ],
            'blocked_intervals' => [],
            'booked_intervals' => [],
            'cart_intervals' => [],
            'capacity' => 1,
            'slot_duration_minutes' => 30,
            'buffer_minutes' => 0,
            'booking_window_days' => 7,
            'is_closed_day' => false,
            'allow_past_slots' => false,
        ], $overrides);
    }

    /**
     * @return array<int, string>
     */
    private function startTimes(AvailabilityResult $result): array
    {
        return array_map(
            static fn (array $slot): string => $slot['start_time'],
            $result->slots,
        );
    }

    public function test_it_generates_slots_on_the_grid_for_a_future_date(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input());

        $this->assertTrue($result->available);
        $this->assertNull($result->reason);
        $this->assertSame(['09:00', '09:30', '10:00', '10:30'], $this->startTimes($result));
        $this->assertSame('11:00', $result->slots[3]['end_time']);
        $this->assertTrue($result->hasSlot('9:00'));
        $this->assertNotNull($result->slotAt('10:30'));
        $this->assertNull($result->slotAt('11:00'));
    }

    public function test_it_rejects_past_dates(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'requested_date' => '2026-12-19',
        ]));

        $this->assertFalse($result->available);
        $this->assertSame(AvailabilityUnavailableReason::PastDate, $result->reason);
        $this->assertSame([], $result->slots);
    }

    public function test_it_enforces_the_booking_window_including_its_last_day(): void
    {
        $engine = new AvailabilityEngine;

        $exceeded = $engine->compute($this->input([
            'requested_date' => '2026-12-28',
        ]));
        $this->assertFalse($exceeded->available);
        $this->assertSame(AvailabilityUnavailableReason::BookingWindowExceeded, $exceeded->reason);

        $boundary = $engine->compute($this->input([
            'requested_date' => '2026-12-27',
        ]));
        $this->assertTrue($boundary->available);
    }

    public function test_it_reports_a_closed_day(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'is_closed_day' => true,
        ]));

        $this->assertFalse($result->available);
        $this->assertSame(AvailabilityUnavailableReason::ClosedDay, $result->reason);
    }

    public function test_it_reports_missing_or_invalid_working_hours(): void
    {
        $engine = new AvailabilityEngine;

        $empty = $engine->compute($this->input([
            'working_hours' => [],
        ]));
        $this->assertSame(AvailabilityUnavailableReason::NoWorkingHours, $empty->reason);

        $invalid = $engine->compute($this->input([
            'working_hours' => [
                ['start_time' => '11:00', 'end_time' => '09:00'],
            ],
        ]));
        $this->assertSame(AvailabilityUnavailableReason::NoWorkingHours, $invalid->reason);
    }

    public function test_it_reports_no_active_personnel_when_capacity_is_zero(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'capacity' => 0,
        ]));

        $this->assertFalse($result->available);
        $this->assertSame(AvailabilityUnavailableReason::NoActivePersonnel, $result->reason);
    }

    public function test_it_reports_blocked_when_every_candidate_is_blocked(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'working_hours' => [
                ['start_time' => '09:00', 'end_time' => '10:00'],
            ],
            'blocked_intervals' => [
                ['start_time' => '09:00', 'end_time' => '10:00'],
            ],
        ]));

        $this->assertFalse($result->available);
        $this->assertSame(AvailabilityUnavailableReason::Blocked, $result->reason);
    }

    public function test_it_removes_only_candidates_overlapping_blocked_intervals(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'blocked_intervals' => [
                ['start_time' => '09:45', 'end_time' => '10:15'],
            ],
        ]));

        $this->assertTrue($result->available);
        $this->assertSame(['09:00', '10:30'], $this->startTimes($result));
    }

    public function test_capacity_counts_overlapping_booked_appointments(): void
    {
        $engine = new AvailabilityEngine;

        $oneBooking = $engine->compute($this->input([
            'capacity' => 2,
            'booked_intervals' => [
                ['start_time' => '10:00', 'end_time' => '10:30'],
            ],
        ]));
        $this->assertSame(['09:00', '09:30', '10:00', '10:30'], $this->startTimes($oneBooking));

        $twoBookings = $engine->compute($this->input([
            'capacity' => 2,
            'booked_intervals' => [
                ['start_time' => '10:00', 'end_time' => '10:30'],
                ['start_time' => '10:00', 'end_time' => '10:30'],
            ],
        ]));
        $this->assertSame(['09:00', '09:30', '10:30'], $this->startTimes($twoBookings));
    }

    public function test_it_skips_consumed_blocks_and_resumes_on_the_slot_grid(): void
    {
        $engine = new AvailabilityEngine;

        $withoutBuffer = $engine->compute($this->input([
            'working_hours' => [
                ['start_time' => '09:00', 'end_time' => '12:00'],
            ],
            'booked_intervals' => [
                ['start_time' => '10:00', 'end_time' => '10:30'],
            ],
        ]));
        $this->assertSame(
            ['09:00', '09:30', '10:30', '11:00', '11:30'],
            $this->startTimes($withoutBuffer),
        );

        $withBuffer = $engine->compute($this->input([
            'working_hours' => [
                ['start_time' => '09:00', 'end_time' => '12:00'],
            ],
            'booked_intervals' => [
                ['start_time' => '10:00', 'end_time' => '10:30'],
            ],
            'buffer_minutes' => 10,
        ]));
        $this->assertSame(
            ['09:00', '09:30', '11:00', '11:30'],
            $this->startTimes($withBuffer),
        );
    }

    public function test_it_handles_off_grid_overlapping_appointments(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'working_hours' => [
                ['start_time' => '09:00', 'end_time' => '12:00'],
            ],
            'booked_intervals' => [
                ['start_time' => '10:10', 'end_time' => '10:40'],
            ],
        ]));

        $this->assertSame(['09:00', '09:30', '11:00', '11:30'], $this->startTimes($result));
    }

    public function test_it_uses_the_service_duration_for_candidates_and_end_times(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'working_hours' => [
                ['start_time' => '09:00', 'end_time' => '12:00'],
            ],
            'slot_duration_minutes' => 60,
        ]));

        $this->assertSame(['09:00', '10:00', '11:00'], $this->startTimes($result));
        $this->assertSame(
            [
                ['start_time' => '09:00', 'end_time' => '10:00'],
                ['start_time' => '10:00', 'end_time' => '11:00'],
                ['start_time' => '11:00', 'end_time' => '12:00'],
            ],
            $result->slots,
        );
    }

    public function test_candidate_duration_override_keeps_the_slot_grid(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'working_hours' => [
                ['start_time' => '09:00', 'end_time' => '12:00'],
            ],
            'slot_duration_minutes' => 30,
            'duration_minutes' => 75,
        ]));

        $this->assertSame(['09:00', '09:30', '10:00', '10:30'], $this->startTimes($result));
        $this->assertSame(
            [
                ['start_time' => '09:00', 'end_time' => '10:15'],
                ['start_time' => '09:30', 'end_time' => '10:45'],
                ['start_time' => '10:00', 'end_time' => '11:15'],
                ['start_time' => '10:30', 'end_time' => '11:45'],
            ],
            $result->slots,
        );
    }

    public function test_it_filters_past_slots_today_unless_staff_allows_them(): void
    {
        $engine = new AvailabilityEngine;

        $public = $engine->compute($this->input([
            'requested_date' => '2026-12-20',
            'current_time' => '10:00',
        ]));
        $this->assertTrue($public->available);
        $this->assertSame(['10:30'], $this->startTimes($public));

        $staff = $engine->compute($this->input([
            'requested_date' => '2026-12-20',
            'current_time' => '10:00',
            'allow_past_slots' => true,
        ]));
        $this->assertSame(['09:00', '09:30', '10:00', '10:30'], $this->startTimes($staff));
    }

    public function test_past_filter_does_not_apply_to_future_dates(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'current_time' => '23:59',
        ]));

        $this->assertSame(['09:00', '09:30', '10:00', '10:30'], $this->startTimes($result));
    }

    public function test_it_reports_slot_unavailable_when_no_candidates_remain(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'requested_date' => '2026-12-20',
            'current_time' => '11:30',
        ]));

        $this->assertFalse($result->available);
        $this->assertSame(AvailabilityUnavailableReason::SlotUnavailable, $result->reason);
    }

    public function test_it_reports_slot_unavailable_when_the_service_does_not_fit(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'slot_duration_minutes' => 180,
        ]));

        $this->assertFalse($result->available);
        $this->assertSame(AvailabilityUnavailableReason::SlotUnavailable, $result->reason);
    }

    public function test_cart_intervals_consume_capacity_like_booked_intervals(): void
    {
        $result = (new AvailabilityEngine)->compute($this->input([
            'cart_intervals' => [
                ['start_time' => '10:00', 'end_time' => '10:30'],
            ],
        ]));

        $this->assertSame(['09:00', '09:30', '10:30'], $this->startTimes($result));
    }
}
