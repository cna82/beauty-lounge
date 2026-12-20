<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Appointment\Enums\AppointmentAction;
use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Appointment\Models\AppointmentHistory;
use App\Modules\Appointment\Resources\AppointmentResource;
use App\Modules\Appointment\Services\AppointmentService;
use App\Modules\Customer\Models\Customer;
use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Scheduling\Models\BreakPeriod;
use App\Modules\Scheduling\Models\Holiday;
use App\Modules\Scheduling\Models\WorkingHour;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class AppointmentLifecycleTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private Customer $customer;

    private ServiceLine $laserLine;

    private Service $laserService;

    private Personnel $operatorOne;

    private Personnel $operatorTwo;

    private User $actor;

    /** @var array<int, WorkingHour> */
    private array $workingHours = [];

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-12-20 12:00:00', 'Asia/Tehran'));

        $this->actor = User::factory()->create();

        for ($weekday = 0; $weekday <= 6; $weekday++) {
            $this->workingHours[$weekday] = WorkingHour::query()->create([
                'expert_id' => null,
                'weekday' => $weekday,
                'start_time' => '09:00:00',
                'end_time' => '18:00:00',
                'is_active' => true,
            ]);
        }

        $this->customer = Customer::query()->create([
            'file_number' => 8001,
            'first_name' => 'Lifecycle',
            'last_name' => 'Tester',
        ]);

        $this->laserLine = ServiceLine::query()->create([
            'name' => 'Laser hair removal',
            'slug' => 'laser-hair-removal',
            'is_active' => true,
        ]);

        $this->laserService = Service::query()->create([
            'service_line_id' => $this->laserLine->id,
            'name' => 'Laser session',
            'duration_minutes' => 30,
            'price' => 1_000_000,
        ]);

        $this->operatorOne = Personnel::factory()->ofType(PersonnelType::Operator)->create();
        $this->operatorTwo = Personnel::factory()->ofType(PersonnelType::Operator)->create();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function service(): AppointmentService
    {
        return app(AppointmentService::class);
    }

    private function settings(): SettingsRepository
    {
        return app(SettingsRepository::class);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return array_replace([
            'customer_id' => $this->customer->id,
            'service_line_id' => $this->laserLine->id,
            'service_ids' => [$this->laserService->id],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'deposit_amount' => 0,
            'apply_deposit' => false,
        ], $overrides);
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    private function create(array $overrides = [], BookingSource $source = BookingSource::Admin, ?int $actorId = null): Appointment
    {
        return $this->service()->create($this->payload($overrides), $actorId ?? $this->actor->id, $source);
    }

    private function latestHistory(Appointment $appointment): AppointmentHistory
    {
        return $appointment->histories()->reorder('id', 'desc')->firstOrFail();
    }

    private function assertConflict(callable $callback): HttpException
    {
        try {
            $callback();
        } catch (HttpException $exception) {
            $this->assertSame(409, $exception->getStatusCode());

            return $exception;
        }

        $this->fail('Expected a 409 HttpException to be thrown.');
    }

    private function assertValidationError(callable $callback, string $key): void
    {
        try {
            $callback();
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey($key, $exception->errors());

            return;
        }

        $this->fail("Expected a ValidationException for [{$key}].");
    }

    public function test_create_computes_totals_duration_end_time_and_snapshots(): void
    {
        $secondService = Service::query()->create([
            'service_line_id' => $this->laserLine->id,
            'name' => 'Full body laser',
            'duration_minutes' => 45,
            'price' => 500_000,
        ]);

        $appointment = $this->create([
            'operator_id' => $this->operatorOne->id,
            'service_ids' => [$this->laserService->id, $secondService->id],
            'total_amount' => 123,
            'deposit_amount' => 200_000,
            'apply_deposit' => true,
            'notes' => 'First visit',
        ], actorId: $this->actor->id);

        $this->assertSame($this->customer->id, $appointment->customer_id);
        $this->assertSame($this->operatorOne->id, $appointment->operator_id);
        $this->assertSame('10:00', $appointment->start_time);
        $this->assertSame('11:15', $appointment->end_time);
        $this->assertSame(1_500_000, $appointment->total_amount);
        $this->assertSame(75, $appointment->durationMinutes());
        $this->assertSame(AppointmentStatus::Booked, $appointment->status);
        $this->assertSame(BookingSource::Admin, $appointment->booking_source);
        $this->assertSame($this->actor->id, $appointment->created_by_id);
        $this->assertSame(1_300_000, $appointment->payableAmount());
        $this->assertSame('2026-12-22', $appointment->appointment_date->toDateString());

        $this->assertDatabaseHas('appointment_service', [
            'appointment_id' => $appointment->id,
            'service_id' => $this->laserService->id,
            'service_name' => 'Laser session',
            'price' => 1_000_000,
            'duration_minutes' => 30,
        ]);
        $this->assertDatabaseHas('appointment_service', [
            'appointment_id' => $appointment->id,
            'service_id' => $secondService->id,
            'service_name' => 'Full body laser',
            'price' => 500_000,
            'duration_minutes' => 45,
        ]);

        $history = $appointment->histories()->firstOrFail();
        $this->assertSame(AppointmentAction::Created, $history->action);
        $this->assertSame($this->actor->id, $history->actor_user_id);
        $this->assertSame('2026-12-22', $history->new_date?->toDateString());
        $this->assertSame('10:00', $history->new_start_time);
        $this->assertSame('11:15', $history->new_end_time);

        // Later catalog changes must not rewrite stored booking snapshots.
        $this->laserService->update([
            'name' => 'Renamed laser',
            'price' => 9_000_000,
            'duration_minutes' => 90,
        ]);

        $fresh = $appointment->fresh(['services']);
        $this->assertSame(1_500_000, $fresh->total_amount);
        $this->assertSame(75, $fresh->durationMinutes());
        $this->assertSame(1_300_000, $fresh->payableAmount());
        $pivot = $fresh->services->firstWhere('id', $this->laserService->id)?->pivot;
        $this->assertNotNull($pivot);
        $this->assertSame('Laser session', $pivot->service_name);
        $this->assertSame(1_000_000, (int) $pivot->price);

        $resource = (new AppointmentResource($fresh->load(['customer', 'serviceLine', 'operator'])))->resolve();
        $this->assertSame(1_500_000, $resource['total_amount']);
        $this->assertSame(1_300_000, $resource['payable_amount']);
        $this->assertSame('10:00', $resource['start_time']);
        $this->assertSame('11:15', $resource['end_time']);
        $this->assertSame(AppointmentStatus::Booked->value, $resource['status']);
        $this->assertSame(BookingSource::Admin->value, $resource['booking_source']);
        $this->assertSame('Laser session', $resource['services'][0]['name']);
        $this->assertSame(1_000_000, $resource['services'][0]['price']);
    }

    public function test_customer_bookings_ignore_operator_and_enforce_capacity_pool(): void
    {
        $first = $this->create([
            'operator_id' => $this->operatorOne->id,
        ], BookingSource::Customer, null);
        $this->assertNull($first->operator_id);
        $this->assertNull($first->created_by_id);
        $this->assertSame(BookingSource::Customer, $first->booking_source);
        $this->assertNull($first->histories()->firstOrFail()->actor_user_id);

        $second = $this->create([
            'operator_id' => $this->operatorTwo->id,
        ], BookingSource::Customer, null);
        $this->assertNull($second->operator_id);

        $this->assertConflict(fn () => $this->create([], BookingSource::Customer, null));

        // Capacity pool is per interval; a non-overlapping slot still works.
        $this->operatorTwo->delete();
        $later = $this->create(['start_time' => '10:30'], BookingSource::Customer, null);
        $this->assertSame('10:30', $later->start_time);
        $this->assertSame('11:00', $later->end_time);
        $this->assertSame(3, Appointment::query()->count());
    }

    public function test_admin_operator_booking_checks_only_that_operators_overlap(): void
    {
        $first = $this->create(['operator_id' => $this->operatorOne->id]);
        $this->assertSame($this->operatorOne->id, $first->operator_id);

        $this->assertConflict(fn () => $this->create([
            'operator_id' => $this->operatorOne->id,
        ]));

        // Another operator can be booked at the same time.
        $other = $this->create([
            'operator_id' => $this->operatorTwo->id,
        ]);
        $this->assertSame($this->operatorTwo->id, $other->operator_id);

        // Back-to-back slots for the same operator are allowed.
        $backToBack = $this->create([
            'operator_id' => $this->operatorOne->id,
            'start_time' => '10:30',
        ]);
        $this->assertSame('11:00', $backToBack->end_time);

        // The same operator is free on another date.
        $anotherDate = $this->create([
            'operator_id' => $this->operatorOne->id,
            'appointment_date' => '2026-12-23',
        ]);
        $this->assertSame('2026-12-23', $anotherDate->appointment_date->toDateString());
    }

    public function test_admin_without_operator_still_uses_clinic_capacity_pool(): void
    {
        $this->operatorTwo->delete();

        $first = $this->create();
        $this->assertNull($first->operator_id);

        $this->assertConflict(fn () => $this->create());

        $this->assertSame(1, Appointment::query()->count());
    }

    public function test_booking_outside_working_hours_breaks_holidays_and_policy_windows_is_rejected(): void
    {
        BreakPeriod::query()->create([
            'working_hour_id' => $this->workingHours[3]->id,
            'start_time' => '10:00:00',
            'end_time' => '10:30:00',
        ]);

        Holiday::query()->create([
            'expert_id' => null,
            'date' => '2026-12-24',
            'kind' => 'holiday',
            'is_full_day' => true,
            'title' => 'Closed',
        ]);

        $this->assertConflict(fn () => $this->create(['start_time' => '08:30']));
        $this->assertConflict(fn () => $this->create(['start_time' => '10:00']));
        $this->assertConflict(fn () => $this->create([
            'appointment_date' => '2026-12-24',
        ]));
        $this->assertConflict(fn () => $this->create([
            'appointment_date' => '2026-12-19',
        ]));
        $this->assertConflict(fn () => $this->create([
            'appointment_date' => '2026-12-28',
        ]));

        // Staff may record a same-day slot whose start time has already passed.
        $sameDayPast = $this->create([
            'appointment_date' => '2026-12-20',
            'start_time' => '10:00',
        ]);
        $this->assertSame('10:00', $sameDayPast->start_time);

        // Public/customer booking filters past slots on today's date.
        $this->assertConflict(fn () => $this->create([
            'appointment_date' => '2026-12-20',
            'start_time' => '09:00',
        ], BookingSource::Customer, null));

        $this->assertSame(1, Appointment::query()->count());
    }

    public function test_cancel_policy_and_state_transitions(): void
    {
        $this->settings()->set(SettingsRepository::MIN_CANCEL_BEFORE_MINUTES, 45);

        $soon = $this->create([
            'appointment_date' => '2026-12-20',
            'start_time' => '12:30',
        ]);

        $this->assertConflict(fn () => $this->service()->cancel(
            $soon,
            'Late customer request',
            $this->actor->id,
            bypassPolicy: false,
        ));

        $cancelledByAdmin = $this->service()->cancel($soon, 'Admin override', $this->actor->id);
        $this->assertSame(AppointmentStatus::Cancelled, $cancelledByAdmin->status);
        $this->assertSame($this->actor->id, $cancelledByAdmin->cancelled_by_id);
        $this->assertSame('Admin override', $cancelledByAdmin->cancel_reason);
        $this->assertNotNull($cancelledByAdmin->cancelled_at);

        $history = $this->latestHistory($cancelledByAdmin);
        $this->assertSame(AppointmentAction::Cancelled, $history->action);
        $this->assertSame('12:30', $history->old_start_time);
        $this->assertSame('Admin override', $history->reason);

        // Terminal states cannot transition again.
        $this->assertConflict(fn () => $this->service()->cancel($cancelledByAdmin));
        $this->assertConflict(fn () => $this->service()->complete($cancelledByAdmin));
        $this->assertConflict(fn () => $this->service()->markNoShow($cancelledByAdmin));
        $this->assertConflict(fn () => $this->service()->reschedule(
            $cancelledByAdmin,
            ['appointment_date' => '2026-12-23', 'start_time' => '10:00'],
        ));
        $this->assertConflict(fn () => $this->service()->update($cancelledByAdmin, [
            'appointment_date' => '2026-12-23',
        ]));

        // Nobody can cancel once the appointment start time has been reached.
        $pastStart = $this->create([
            'appointment_date' => '2026-12-20',
            'start_time' => '11:30',
        ]);
        $this->assertConflict(fn () => $this->service()->cancel($pastStart, 'Too late', $this->actor->id));

        // Customer cancellation with enough notice succeeds and frees capacity.
        $future = $this->create([
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'operator_id' => $this->operatorOne->id,
        ]);
        $cancelled = $this->service()->cancel(
            $future,
            'Changed plans',
            $this->actor->id,
            bypassPolicy: false,
        );
        $this->assertSame(AppointmentStatus::Cancelled, $cancelled->status);

        $rebooked = $this->create([
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'operator_id' => $this->operatorOne->id,
        ]);
        $this->assertSame(AppointmentStatus::Booked, $rebooked->status);
    }

    public function test_reschedule_policy_conflicts_and_history(): void
    {
        $this->settings()->set(SettingsRepository::MIN_RESCHEDULE_BEFORE_MINUTES, 120);

        $appointment = $this->create([
            'operator_id' => $this->operatorOne->id,
        ]);

        $moved = $this->service()->reschedule(
            $appointment,
            [
                'appointment_date' => '2026-12-22',
                'start_time' => '11:00',
                'reason' => 'Customer asked',
            ],
            $this->actor->id,
            bypassPolicy: false,
        );

        $this->assertSame('11:00', $moved->start_time);
        $this->assertSame('11:30', $moved->end_time);
        $history = $this->latestHistory($moved);
        $this->assertSame(AppointmentAction::Rescheduled, $history->action);
        $this->assertSame('10:00', $history->old_start_time);
        $this->assertSame('11:00', $history->new_start_time);
        $this->assertSame('Customer asked', $history->reason);

        $historyCount = $moved->histories()->count();
        $unchanged = $this->service()->reschedule($moved, [
            'appointment_date' => '2026-12-22',
            'start_time' => '11:00',
        ]);
        $this->assertSame($historyCount, $unchanged->histories()->count());

        // Under the reschedule notice window customers are blocked; admins bypass it.
        Carbon::setTestNow(Carbon::parse('2026-12-20 12:15:00', 'Asia/Tehran'));
        $soon = $this->create([
            'appointment_date' => '2026-12-20',
            'start_time' => '12:30',
        ]);
        $this->assertConflict(fn () => $this->service()->reschedule(
            $soon,
            ['appointment_date' => '2026-12-20', 'start_time' => '13:00'],
            $this->actor->id,
            bypassPolicy: false,
        ));
        $rescheduledByAdmin = $this->service()->reschedule(
            $soon,
            ['appointment_date' => '2026-12-20', 'start_time' => '13:00'],
            $this->actor->id,
        );
        $this->assertSame('13:00', $rescheduledByAdmin->start_time);

        Carbon::setTestNow(Carbon::parse('2026-12-20 12:00:00', 'Asia/Tehran'));

        // Operator conflicts are rejected; operator changes are recorded in metadata.
        $second = $this->create([
            'appointment_date' => '2026-12-23',
            'start_time' => '10:00',
            'operator_id' => $this->operatorOne->id,
        ]);
        $third = $this->create([
            'appointment_date' => '2026-12-23',
            'start_time' => '10:00',
            'operator_id' => $this->operatorTwo->id,
        ]);

        $this->assertConflict(fn () => $this->service()->reschedule($third, [
            'appointment_date' => '2026-12-23',
            'start_time' => '10:00',
            'operator_id' => $this->operatorOne->id,
        ]));

        $switched = $this->service()->reschedule($third, [
            'appointment_date' => '2026-12-23',
            'start_time' => '10:30',
            'operator_id' => $this->operatorOne->id,
        ]);
        $this->assertSame('10:30', $switched->start_time);
        $this->assertSame($this->operatorOne->id, $switched->operator_id);
        $meta = $this->latestHistory($switched)->metadata;
        $this->assertSame($this->operatorTwo->id, $meta['old_operator_id']);
        $this->assertSame($this->operatorOne->id, $meta['new_operator_id']);

        // Customer reschedule cannot change the operator.
        $customerMoved = $this->service()->reschedule($second, [
            'appointment_date' => '2026-12-23',
            'start_time' => '11:00',
            'operator_id' => $this->operatorTwo->id,
        ], $this->actor->id, bypassPolicy: false);
        $this->assertSame($this->operatorOne->id, $customerMoved->operator_id);
    }

    public function test_complete_and_no_show_only_from_booked_and_record_history(): void
    {
        $first = $this->create();
        $completed = $this->service()->complete($first, $this->actor->id);

        $this->assertSame(AppointmentStatus::Completed, $completed->status);
        $this->assertNotNull($completed->completed_at);
        $history = $this->latestHistory($completed);
        $this->assertSame(AppointmentAction::Completed, $history->action);
        $this->assertSame($this->actor->id, $history->actor_user_id);

        $this->assertConflict(fn () => $this->service()->complete($completed));
        $this->assertConflict(fn () => $this->service()->markNoShow($completed));
        $this->assertConflict(fn () => $this->service()->cancel($completed));
        $this->assertConflict(fn () => $this->service()->reschedule($completed, [
            'appointment_date' => '2026-12-23',
            'start_time' => '10:00',
        ]));

        $second = $this->create(['start_time' => '11:00']);
        $noShow = $this->service()->markNoShow($second, $this->actor->id);

        $this->assertSame(AppointmentStatus::NoShow, $noShow->status);
        $noShowHistory = $this->latestHistory($noShow);
        $this->assertSame(AppointmentAction::NoShow, $noShowHistory->action);
        $this->assertSame($this->actor->id, $noShowHistory->actor_user_id);

        $this->assertConflict(fn () => $this->service()->complete($noShow));
        $this->assertConflict(fn () => $this->service()->markNoShow($noShow));
        $this->assertConflict(fn () => $this->service()->cancel($noShow));
        $this->assertConflict(fn () => $this->service()->update($noShow, ['start_time' => '12:00']));
    }

    public function test_assign_operator_checks_type_overlap_and_records_history(): void
    {
        $appointment = $this->create([], BookingSource::Customer, null);
        $doctor = Personnel::factory()->ofType(PersonnelType::Doctor)->create();

        $this->assertValidationError(
            fn () => $this->service()->assignOperator($appointment, $doctor->id, $this->actor->id),
            'operator_id',
        );

        $assigned = $this->service()->assignOperator($appointment, $this->operatorOne->id, $this->actor->id);
        $this->assertSame($this->operatorOne->id, $assigned->operator_id);

        $history = $this->latestHistory($assigned);
        $this->assertSame(AppointmentAction::Rescheduled, $history->action);
        $this->assertNull($history->metadata['old_operator_id']);
        $this->assertSame($this->operatorOne->id, $history->metadata['new_operator_id']);
        $historyCount = $assigned->histories()->count();

        $same = $this->service()->assignOperator($assigned, $this->operatorOne->id, $this->actor->id);
        $this->assertSame($historyCount, $same->histories()->count());

        $other = $this->create([
            'start_time' => '10:00',
            'operator_id' => $this->operatorTwo->id,
        ]);
        $this->assertConflict(fn () => $this->service()->assignOperator($other, $this->operatorOne->id));

        $cleared = $this->service()->assignOperator($other, null, $this->actor->id);
        $this->assertNull($cleared->operator_id);
        $clearHistory = $this->latestHistory($cleared);
        $this->assertSame($this->operatorTwo->id, $clearHistory->metadata['old_operator_id']);
        $this->assertNull($clearHistory->metadata['new_operator_id']);

        $completed = $this->create([
            'appointment_date' => '2026-12-23',
            'start_time' => '11:00',
        ]);
        $this->service()->complete($completed);
        $this->assertConflict(fn () => $this->service()->assignOperator($completed, $this->operatorOne->id));
    }

    public function test_deposit_credits_consume_fifo_and_snapshots_stay_independent(): void
    {
        $firstCredit = $this->create([
            'appointment_date' => '2026-12-21',
            'start_time' => '09:00',
            'deposit_amount' => 100_000,
            'apply_deposit' => false,
        ]);
        $secondCredit = $this->create([
            'appointment_date' => '2026-12-21',
            'start_time' => '10:00',
            'deposit_amount' => 200_000,
            'apply_deposit' => false,
        ]);
        $thirdCredit = $this->create([
            'appointment_date' => '2026-12-21',
            'start_time' => '11:00',
            'deposit_amount' => 150_000,
            'apply_deposit' => false,
        ]);

        $applied = $this->create([
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'deposit_amount' => 300_000,
            'apply_deposit' => true,
            'use_existing_deposit' => true,
        ]);

        $this->assertSame(1_000_000, $applied->total_amount);
        $this->assertSame(700_000, $applied->payableAmount());
        $this->assertSame($applied->id, $firstCredit->fresh()->deposit_consumed_by_id);
        $this->assertSame($applied->id, $secondCredit->fresh()->deposit_consumed_by_id);
        $this->assertNull($thirdCredit->fresh()->deposit_consumed_by_id);
    }

    public function test_duplicate_active_operator_slot_is_guarded_and_cancelled_slot_can_be_reused(): void
    {
        $first = $this->create(['operator_id' => $this->operatorOne->id]);

        try {
            Appointment::query()->create([
                'customer_id' => $this->customer->id,
                'service_line_id' => $this->laserLine->id,
                'operator_id' => $this->operatorOne->id,
                'appointment_date' => '2026-12-22',
                'start_time' => '10:00',
                'end_time' => '10:30',
                'status' => AppointmentStatus::Booked,
                'booking_source' => BookingSource::Admin,
                'total_amount' => 1_000_000,
                'deposit_amount' => 0,
                'apply_deposit' => false,
            ]);
            $this->fail('Expected the partial unique index to reject a duplicate booked slot.');
        } catch (QueryException $exception) {
            $this->assertStringContainsString('UNIQUE constraint failed', $exception->getMessage());
        }

        $this->service()->cancel($first, 'Freed up', $this->actor->id);

        $rebooked = $this->create(['operator_id' => $this->operatorOne->id]);
        $this->assertSame('10:00', $rebooked->start_time);
    }

    public function test_update_revalidates_schedule_conflicts_line_changes_and_operator_type(): void
    {
        $appointment = $this->create([
            'appointment_date' => '2026-12-23',
            'start_time' => '10:00',
            'operator_id' => $this->operatorOne->id,
        ]);
        $busy = $this->create([
            'appointment_date' => '2026-12-23',
            'start_time' => '11:00',
            'operator_id' => $this->operatorTwo->id,
        ]);

        $moved = $this->service()->update($appointment, [
            'start_time' => '10:30',
        ], $this->actor->id);
        $this->assertSame('10:30', $moved->start_time);
        $this->assertSame('11:00', $moved->end_time);
        $this->assertDatabaseHas('appointment_histories', [
            'appointment_id' => $appointment->id,
            'action' => AppointmentAction::Rescheduled->value,
            'old_start_time' => '10:00',
            'new_start_time' => '10:30',
        ]);

        // Updating a non-booked appointment's schedule is rejected.
        $this->service()->complete($busy);
        $this->assertConflict(fn () => $this->service()->update($busy, ['start_time' => '12:00']));

        // Services must belong to the appointment's line; switching lines requires an explicit line id.
        $facialLine = ServiceLine::query()->create([
            'name' => 'Facial',
            'slug' => 'facial',
            'is_active' => true,
        ]);
        $facialService = Service::query()->create([
            'service_line_id' => $facialLine->id,
            'name' => 'Facial cleaning',
            'duration_minutes' => 45,
            'price' => 750_000,
        ]);
        $facialStaff = Personnel::factory()->ofType(PersonnelType::Facial)->create();

        $this->assertValidationError(fn () => $this->service()->update($appointment, [
            'service_ids' => [$facialService->id],
        ], $this->actor->id), 'service_ids');

        $this->assertValidationError(fn () => $this->service()->update($appointment, [
            'service_line_id' => $facialLine->id,
            'service_ids' => [$facialService->id],
        ], $this->actor->id), 'operator_id');

        // Changing line with matching operator works and recomputes amount/duration.
        $changedLine = $this->service()->update($appointment, [
            'service_line_id' => $facialLine->id,
            'service_ids' => [$facialService->id],
            'operator_id' => $facialStaff->id,
        ], $this->actor->id);
        $this->assertSame($facialLine->id, $changedLine->service_line_id);
        $this->assertSame($facialStaff->id, $changedLine->operator_id);
        $this->assertSame(750_000, $changedLine->total_amount);
        $this->assertSame('10:30', $changedLine->start_time);
        $this->assertSame('11:15', $changedLine->end_time);
        $this->assertDatabaseHas('appointment_service', [
            'appointment_id' => $appointment->id,
            'service_id' => $facialService->id,
            'service_name' => 'Facial cleaning',
            'price' => 750_000,
            'duration_minutes' => 45,
        ]);
    }
}
