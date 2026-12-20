<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Appointment\Domain\AvailabilityResult;
use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Enums\AvailabilityUnavailableReason;
use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Appointment\Services\AvailabilityService;
use App\Modules\Customer\Models\Customer;
use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Scheduling\Models\BreakPeriod;
use App\Modules\Scheduling\Models\Holiday;
use App\Modules\Scheduling\Models\WorkingHour;
use App\Modules\Service\Models\ServiceLine;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AvailabilityServiceTest extends TestCase
{
    use RefreshDatabase;

    private Customer $customer;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-12-20 12:00:00', 'Asia/Tehran'));
        $this->customer = Customer::query()->create([
            'file_number' => 9001,
            'first_name' => 'Availability',
            'last_name' => 'Tester',
        ]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function service(): AvailabilityService
    {
        return app(AvailabilityService::class);
    }

    private function settings(): SettingsRepository
    {
        return app(SettingsRepository::class);
    }

    private function line(string $slug): ServiceLine
    {
        return ServiceLine::query()->create([
            'name' => ucfirst(str_replace('-', ' ', $slug)),
            'slug' => $slug,
            'is_active' => true,
        ]);
    }

    private function workingHour(
        int $weekday,
        string $start = '09:00:00',
        string $end = '12:00:00',
        ?int $expertId = null,
    ): WorkingHour {
        return WorkingHour::query()->create([
            'expert_id' => $expertId,
            'weekday' => $weekday,
            'start_time' => $start,
            'end_time' => $end,
            'is_active' => true,
        ]);
    }

    private function personnel(PersonnelType $type): Personnel
    {
        return Personnel::factory()->ofType($type)->create();
    }

    private function book(
        ServiceLine $line,
        string $date,
        string $start,
        string $end,
        ?Personnel $operator = null,
        AppointmentStatus $status = AppointmentStatus::Booked,
    ): Appointment {
        return Appointment::query()->create([
            'customer_id' => $this->customer->id,
            'service_line_id' => $line->id,
            'operator_id' => $operator?->id,
            'appointment_date' => $date,
            'start_time' => $start,
            'end_time' => $end,
            'status' => $status,
            'booking_source' => BookingSource::Customer,
            'total_amount' => 1_000_000,
            'deposit_amount' => 0,
            'apply_deposit' => false,
        ]);
    }

    /**
     * @return array<int, string>
     */
    private function slotStarts(AvailabilityResult $result): array
    {
        return array_map(static fn (array $slot): string => $slot['start_time'], $result->slots);
    }

    public function test_it_uses_clinic_working_hours_for_the_requested_weekday_and_ignores_expert_schedules(): void
    {
        $line = $this->line('laser-hair-removal');
        $this->personnel(PersonnelType::Operator);
        $expert = User::factory()->create();

        $this->workingHour(3, '09:00:00', '12:00:00');
        $this->workingHour(2, '08:00:00', '09:00:00');
        $this->workingHour(3, '20:00:00', '21:00:00', $expert->id);

        $tuesday = $this->service()->getAvailableSlots($line->id, '2026-12-22');
        $this->assertTrue($tuesday->available);
        $this->assertSame(
            ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'],
            $this->slotStarts($tuesday),
        );

        $monday = $this->service()->getAvailableSlots($line->id, '2026-12-21');
        $this->assertSame(['08:00', '08:30'], $this->slotStarts($monday));
    }

    public function test_breaks_are_removed_from_availability(): void
    {
        $line = $this->line('laser-hair-removal');
        $this->personnel(PersonnelType::Operator);

        $workingHour = $this->workingHour(3);
        BreakPeriod::query()->create([
            'working_hour_id' => $workingHour->id,
            'start_time' => '10:00:00',
            'end_time' => '10:30:00',
        ]);

        $result = $this->service()->getAvailableSlots($line->id, '2026-12-22');

        $this->assertSame(['09:00', '09:30', '10:30', '11:00', '11:30'], $this->slotStarts($result));
    }

    public function test_full_day_and_partial_holidays_block_availability(): void
    {
        $line = $this->line('laser-hair-removal');
        $this->personnel(PersonnelType::Operator);
        $this->workingHour(3);
        $this->workingHour(4);

        Holiday::query()->create([
            'expert_id' => null,
            'date' => '2026-12-22',
            'kind' => 'holiday',
            'is_full_day' => true,
            'title' => 'Closure',
        ]);

        Holiday::query()->create([
            'expert_id' => null,
            'date' => '2026-12-23',
            'kind' => 'blocked',
            'is_full_day' => false,
            'start_time' => '09:00:00',
            'end_time' => '10:00:00',
            'title' => 'Maintenance',
        ]);

        $closed = $this->service()->getAvailableSlots($line->id, '2026-12-22');
        $this->assertFalse($closed->available);
        $this->assertSame(AvailabilityUnavailableReason::ClosedDay, $closed->reason);

        $blocked = $this->service()->getAvailableSlots($line->id, '2026-12-23');
        $this->assertTrue($blocked->available);
        $this->assertSame(['10:00', '10:30', '11:00', '11:30'], $this->slotStarts($blocked));
    }

    public function test_capacity_is_counted_from_active_personnel_of_the_mapped_type_across_shared_lines(): void
    {
        $filler = $this->line('filler-rejuvenation');
        $whitening = $this->line('whitening');
        $laser = $this->line('laser-hair-removal');

        $doctorOne = $this->personnel(PersonnelType::Doctor);
        $this->personnel(PersonnelType::Doctor);
        $deletedDoctor = $this->personnel(PersonnelType::Doctor);
        $deletedDoctor->delete();
        $this->personnel(PersonnelType::Operator);

        $this->workingHour(3);

        // Two overlapping appointments consume both Doctor units.
        $this->book($whitening, '2026-12-22', '10:00', '10:30');
        $this->book($filler, '2026-12-22', '10:00', '10:30', $doctorOne);

        // An Operator-line appointment must not consume Doctor capacity.
        $this->book($laser, '2026-12-22', '10:00', '10:30');

        $doctorAvailability = $this->service()->getAvailableSlots($filler->id, '2026-12-22');
        $this->assertTrue($doctorAvailability->available);
        $this->assertFalse($doctorAvailability->hasSlot('10:00'));
        $this->assertTrue($doctorAvailability->hasSlot('09:30'));
        $this->assertTrue($doctorAvailability->hasSlot('10:30'));
        $this->assertSame(['09:00', '09:30', '10:30', '11:00', '11:30'], $this->slotStarts($doctorAvailability));

        $operatorAvailability = $this->service()->getAvailableSlots($laser->id, '2026-12-22');
        $this->assertFalse($operatorAvailability->hasSlot('10:00'));
        $this->assertTrue($operatorAvailability->hasSlot('09:30'));
    }

    public function test_operator_specific_availability_checks_only_that_operator(): void
    {
        $line = $this->line('laser-hair-removal');
        $operatorOne = $this->personnel(PersonnelType::Operator);
        $operatorTwo = $this->personnel(PersonnelType::Operator);
        $doctor = $this->personnel(PersonnelType::Doctor);
        $this->workingHour(3);

        $this->book($line, '2026-12-22', '10:00', '10:30', $operatorOne);

        $first = $this->service()->getAvailableSlots($line->id, '2026-12-22', operatorId: $operatorOne->id);
        $this->assertFalse($first->hasSlot('10:00'));
        $this->assertTrue($first->hasSlot('10:30'));

        $second = $this->service()->getAvailableSlots($line->id, '2026-12-22', operatorId: $operatorTwo->id);
        $this->assertTrue($second->hasSlot('10:00'));

        $wrongType = $this->service()->getAvailableSlots($line->id, '2026-12-22', operatorId: $doctor->id);
        $this->assertFalse($wrongType->available);
        $this->assertSame(AvailabilityUnavailableReason::NoActivePersonnel, $wrongType->reason);
    }

    public function test_excluding_an_appointment_frees_its_own_capacity(): void
    {
        $line = $this->line('laser-hair-removal');
        $this->personnel(PersonnelType::Operator);
        $this->workingHour(3);
        $appointment = $this->book($line, '2026-12-22', '10:00', '10:30');

        $withoutExclusion = $this->service()->getAvailableSlots($line->id, '2026-12-22');
        $this->assertFalse($withoutExclusion->hasSlot('10:00'));

        $withExclusion = $this->service()->getAvailableSlots(
            $line->id,
            '2026-12-22',
            excludeAppointmentId: $appointment->id,
        );
        $this->assertTrue($withExclusion->hasSlot('10:00'));
    }

    public function test_buffer_blocks_the_slot_after_an_appointment_and_checks_operator_overlap(): void
    {
        $line = $this->line('laser-hair-removal');
        $operator = $this->personnel(PersonnelType::Operator);
        $this->workingHour(3);
        $this->settings()->set(SettingsRepository::BUFFER_TIME_MINUTES, 10);
        $this->book($line, '2026-12-22', '10:00', '10:30', $operator);

        $availability = $this->service()->getAvailableSlots($line->id, '2026-12-22');
        $this->assertSame(['09:00', '09:30', '11:00', '11:30'], $this->slotStarts($availability));

        $availabilityService = $this->service();
        $this->assertFalse($availabilityService->operatorHasOverlap($operator->id, '2026-12-22', '09:50', '10:00'));
        $this->assertTrue($availabilityService->operatorHasOverlap($operator->id, '2026-12-22', '10:30', '11:00'));
        $this->assertFalse($availabilityService->operatorHasOverlap($operator->id, '2026-12-22', '10:50', '11:20'));
    }

    public function test_booking_window_and_past_date_use_configured_settings(): void
    {
        $line = $this->line('laser-hair-removal');
        $this->personnel(PersonnelType::Operator);
        $this->workingHour(4);
        $this->settings()->set(SettingsRepository::BOOKING_WINDOW_DAYS, 3);

        $past = $this->service()->getAvailableSlots($line->id, '2026-12-19');
        $this->assertFalse($past->available);
        $this->assertSame(AvailabilityUnavailableReason::PastDate, $past->reason);

        $beyond = $this->service()->getAvailableSlots($line->id, '2026-12-24');
        $this->assertFalse($beyond->available);
        $this->assertSame(AvailabilityUnavailableReason::BookingWindowExceeded, $beyond->reason);

        $boundary = $this->service()->getAvailableSlots($line->id, '2026-12-23');
        $this->assertTrue($boundary->available);
    }

    public function test_timezone_setting_derives_local_today_and_current_time(): void
    {
        // 21:00 UTC on Dec 20 is 00:30 on Dec 21 in Asia/Tehran.
        Carbon::setTestNow(Carbon::parse('2026-12-20 21:00:00', 'UTC'));

        $line = $this->line('laser-hair-removal');
        $this->personnel(PersonnelType::Operator);
        $this->workingHour(2);
        $this->workingHour(1);

        $tehranYesterday = $this->service()->getAvailableSlots($line->id, '2026-12-20');
        $this->assertFalse($tehranYesterday->available);
        $this->assertSame(AvailabilityUnavailableReason::PastDate, $tehranYesterday->reason);

        $tehranToday = $this->service()->getAvailableSlots($line->id, '2026-12-21');
        $this->assertTrue($tehranToday->available);
        $this->assertTrue($tehranToday->hasSlot('09:00'));

        $this->settings()->set(SettingsRepository::TIMEZONE, 'UTC');

        $utcToday = $this->service()->getAvailableSlots($line->id, '2026-12-20');
        $this->assertFalse($utcToday->available);
        $this->assertSame(AvailabilityUnavailableReason::SlotUnavailable, $utcToday->reason);
    }

    public function test_slot_duration_setting_drives_the_grid_and_explicit_duration_overrides_it(): void
    {
        $line = $this->line('laser-hair-removal');
        $this->personnel(PersonnelType::Operator);
        $this->workingHour(3);
        $this->settings()->set(SettingsRepository::SLOT_DURATION_MINUTES, 60);

        $hourly = $this->service()->getAvailableSlots($line->id, '2026-12-22');
        $this->assertSame(['09:00', '10:00', '11:00'], $this->slotStarts($hourly));
        $this->assertSame('10:00', $hourly->slots[0]['end_time']);

        $ninety = $this->service()->getAvailableSlots($line->id, '2026-12-22', durationMinutes: 90);
        $this->assertSame(['09:00', '10:00'], $this->slotStarts($ninety));
        $this->assertSame('10:30', $ninety->slots[0]['end_time']);
        $this->assertSame('11:30', $ninety->slots[1]['end_time']);
    }

    public function test_it_reports_no_active_personnel_for_unmapped_or_unstaffed_lines(): void
    {
        $facial = $this->line('facial');
        $legacyLaser = $this->line('laser');
        $this->personnel(PersonnelType::Operator);
        $this->workingHour(3);

        $facialAvailability = $this->service()->getAvailableSlots($facial->id, '2026-12-22');
        $this->assertFalse($facialAvailability->available);
        $this->assertSame(AvailabilityUnavailableReason::NoActivePersonnel, $facialAvailability->reason);

        $legacyAvailability = $this->service()->getAvailableSlots($legacyLaser->id, '2026-12-22');
        $this->assertFalse($legacyAvailability->available);
        $this->assertSame(AvailabilityUnavailableReason::NoActivePersonnel, $legacyAvailability->reason);
    }
}
