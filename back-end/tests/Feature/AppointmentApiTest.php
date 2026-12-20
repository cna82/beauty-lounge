<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Customer\Models\Customer;
use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Scheduling\Models\Holiday;
use App\Modules\Scheduling\Models\WorkingHour;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class AppointmentApiTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private ServiceLine $laserLine;

    private Service $laser;

    private Service $fullBody;

    private Personnel $operatorOne;

    private Personnel $operatorTwo;

    private Customer $customer;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-12-20 12:00:00', 'Asia/Tehran'));

        for ($weekday = 0; $weekday <= 6; $weekday++) {
            WorkingHour::query()->create([
                'expert_id' => null,
                'weekday' => $weekday,
                'start_time' => '09:00:00',
                'end_time' => '18:00:00',
                'is_active' => true,
            ]);
        }

        $this->laserLine = ServiceLine::query()->create([
            'name' => 'Laser hair removal',
            'slug' => 'laser-hair-removal',
            'is_active' => true,
        ]);

        $this->laser = Service::query()->create([
            'service_line_id' => $this->laserLine->id,
            'name' => 'Laser session',
            'duration_minutes' => 30,
            'price' => 1_000_000,
            'is_active' => true,
        ]);

        $this->fullBody = Service::query()->create([
            'service_line_id' => $this->laserLine->id,
            'name' => 'Full body laser',
            'duration_minutes' => 45,
            'price' => 500_000,
            'is_active' => true,
        ]);

        $this->operatorOne = Personnel::factory()->ofType(PersonnelType::Operator)->create();
        $this->operatorTwo = Personnel::factory()->ofType(PersonnelType::Operator)->create();

        $this->customer = Customer::query()->create([
            'file_number' => 9101,
            'first_name' => 'API',
            'last_name' => 'Customer',
        ]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function actingAsCustomer(array $attributes = []): User
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Role::findOrCreate('customer', 'web');
        $user = User::factory()->create($attributes);
        $user->assignRole('customer');
        $this->actingAs($user, 'sanctum');

        return $user;
    }

    private function createAdminAppointment(array $overrides = []): Appointment
    {
        if (auth('sanctum')->user() === null) {
            $this->actingAsAdmin();
        }

        $response = $this->postJson('/api/v1/admin/appointments', array_replace([
            'customer_id' => $this->customer->id,
            'service_line_id' => $this->laserLine->id,
            'service_ids' => [$this->laser->id],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'deposit_amount' => 0,
            'apply_deposit' => false,
        ], $overrides))->assertCreated();

        return Appointment::query()->findOrFail($response->json('id'));
    }

    public function test_admin_availability_computes_service_duration_operator_conflicts_and_past_bypass(): void
    {
        $this->actingAsAdmin();

        $response = $this->getJson('/api/v1/admin/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-22',
            'service_ids' => [$this->laser->id, $this->fullBody->id],
        ]))->assertOk();

        $response->assertJsonPath('available', true)
            ->assertJsonPath('reason', null)
            ->assertJsonPath('duration_minutes', 75)
            ->assertJsonPath('total_amount', 1_500_000)
            ->assertJsonPath('service_line_id', $this->laserLine->id)
            ->assertJsonPath('slots.0.start_time', '09:00')
            ->assertJsonPath('slots.0.end_time', '10:15');

        // Busy operator: only that operator loses the conflicting slot.
        $this->createAdminAppointment([
            'operator_id' => $this->operatorOne->id,
            'service_ids' => [$this->laser->id],
            'start_time' => '10:00',
        ]);

        $operatorOne = $this->getJson('/api/v1/admin/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-22',
            'service_ids' => [$this->laser->id],
            'operator_id' => $this->operatorOne->id,
        ]))->assertOk()->json();

        $starts = array_column($operatorOne['slots'], 'start_time');
        $this->assertNotContains('10:00', $starts);
        $this->assertContains('09:30', $starts);
        $this->assertContains('10:30', $starts);

        // Staff availability allows already-passed slots today.
        $today = $this->getJson('/api/v1/admin/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-20',
            'service_ids' => [$this->laser->id],
        ]))->assertOk()->json();
        $this->assertContains('09:00', array_column($today['slots'], 'start_time'));

        // Holiday reports a closed-day reason.
        Holiday::query()->create([
            'expert_id' => null,
            'date' => '2026-12-24',
            'kind' => 'holiday',
            'is_full_day' => true,
            'title' => 'Closed',
        ]);

        $this->getJson('/api/v1/admin/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-24',
            'service_ids' => [$this->laser->id],
        ]))->assertOk()
            ->assertJsonPath('available', false)
            ->assertJsonPath('reason', 'closed_day')
            ->assertJsonPath('slots', []);
    }

    public function test_admin_availability_rejects_services_from_another_line(): void
    {
        $this->actingAsAdmin();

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
            'is_active' => true,
        ]);

        $this->getJson('/api/v1/admin/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-22',
            'service_ids' => [$facialService->id],
        ]))->assertUnprocessable()->assertJsonValidationErrors(['service_ids']);
    }

    public function test_public_availability_enforces_service_duration_past_slots_and_window(): void
    {
        $query = http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-20',
            'service_ids' => [$this->laser->id, $this->fullBody->id],
        ]);

        // At 12:00 Tehran, today's 09:00-12:00 slots are filtered out.
        $today = $this->getJson("/api/v1/public/availability?{$query}")->assertOk();
        $today->assertJsonPath('available', true)
            ->assertJsonPath('duration_minutes', 75)
            ->assertJsonPath('total_amount', 1_500_000);
        $starts = array_column($today->json('slots'), 'start_time');
        $this->assertNotContains('09:00', $starts);
        $this->assertNotContains('11:30', $starts);
        $this->assertContains('12:30', $starts);

        $this->getJson('/api/v1/public/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-19',
            'service_ids' => [$this->laser->id],
        ]))->assertOk()
            ->assertJsonPath('available', false)
            ->assertJsonPath('reason', 'past_date');

        $this->getJson('/api/v1/public/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-28',
            'service_ids' => [$this->laser->id],
        ]))->assertOk()
            ->assertJsonPath('available', false)
            ->assertJsonPath('reason', 'booking_window_exceeded');
    }

    public function test_public_availability_validates_service_selection(): void
    {
        $this->getJson('/api/v1/public/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-22',
            'service_ids' => [],
        ]))->assertUnprocessable()->assertJsonValidationErrors(['service_ids']);

        $this->getJson('/api/v1/public/availability?'.http_build_query([
            'service_line_id' => $this->laserLine->id,
            'appointment_date' => '2026-12-22',
            'service_ids' => [$this->laser->id],
        ]))->assertOk();
    }

    public function test_public_booking_creates_customer_appointment_and_reuses_customer_by_phone(): void
    {
        $payload = [
            'service_ids' => [$this->laser->id, $this->fullBody->id],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'name' => 'سارا محمدی',
            'phone' => '۰۹۱۲۳۴۵۶۷۸۹',
            'notes' => 'اولین مراجعه',
            'consent' => true,
        ];

        $response = $this->postJson('/api/v1/public/appointments', $payload)->assertCreated();
        $response->assertJsonPath('booking_source', BookingSource::Customer->value)
            ->assertJsonPath('operator_id', null)
            ->assertJsonPath('status', AppointmentStatus::Booked->value)
            ->assertJsonPath('start_time', '10:00')
            ->assertJsonPath('end_time', '11:15')
            ->assertJsonPath('total_amount', 1_500_000)
            ->assertJsonPath('service_line_id', $this->laserLine->id)
            ->assertJsonPath('services.0.name', 'Laser session')
            ->assertJsonPath('services.1.name', 'Full body laser');

        $appointmentId = $response->json('id');
        $customerId = $response->json('customer_id');

        $this->assertDatabaseHas('appointments', [
            'id' => $appointmentId,
            'customer_id' => $customerId,
            'operator_id' => null,
            'booking_source' => BookingSource::Customer->value,
            'created_by_id' => null,
            'status' => AppointmentStatus::Booked->value,
            'total_amount' => 1_500_000,
            'deposit_amount' => 0,
            'apply_deposit' => false,
        ]);
        $this->assertDatabaseHas('appointment_histories', [
            'appointment_id' => $appointmentId,
            'action' => 'created',
            'actor_user_id' => null,
        ]);
        $this->assertDatabaseHas('customers', [
            'id' => $customerId,
            'first_name' => 'سارا',
            'last_name' => 'محمدی',
        ]);
        $this->assertDatabaseHas('customer_phones', [
            'customer_id' => $customerId,
            'phone' => '09123456789',
            'is_primary' => true,
        ]);
        $this->assertDatabaseHas('customer_service_line', [
            'customer_id' => $customerId,
            'service_line_id' => $this->laserLine->id,
        ]);

        // Same phone on a later date reuses the same customer record.
        $second = $this->postJson('/api/v1/public/appointments', [
            ...$payload,
            'appointment_date' => '2026-12-23',
            'operator_id' => $this->operatorOne->id,
        ])->assertCreated();

        $second->assertJsonPath('customer_id', $customerId);
        $second->assertJsonPath('operator_id', null);
        $this->assertSame(2, Customer::query()->count());
        $this->assertSame(1, Customer::query()->where('id', '!=', $this->customer->id)->count());
    }

    public function test_public_booking_enforces_capacity_validation_and_availability(): void
    {
        $this->operatorTwo->delete();

        $payload = [
            'service_ids' => [$this->laser->id],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'name' => 'علی رضایی',
            'phone' => '09121112233',
            'consent' => true,
        ];

        $this->postJson('/api/v1/public/appointments', $payload)->assertCreated();
        $this->postJson('/api/v1/public/appointments', $payload)->assertStatus(409);

        Holiday::query()->create([
            'expert_id' => null,
            'date' => '2026-12-24',
            'kind' => 'holiday',
            'is_full_day' => true,
            'title' => 'Closed',
        ]);

        $this->postJson('/api/v1/public/appointments', [
            ...$payload,
            'phone' => '09121112234',
            'start_time' => '09:00',
            'consent' => false,
        ])->assertUnprocessable()->assertJsonValidationErrors(['consent']);

        $this->postJson('/api/v1/public/appointments', [
            ...$payload,
            'phone' => '09121112234',
            'appointment_date' => '2026-12-24',
        ])->assertStatus(409);

        $this->assertSame(1, Appointment::query()->count());
        $this->assertSame(
            'closed_day',
            $this->getJson('/api/v1/public/availability?'.http_build_query([
                'service_line_id' => $this->laserLine->id,
                'appointment_date' => '2026-12-24',
                'service_ids' => [$this->laser->id],
            ]))->assertOk()->json('reason'),
        );
    }

    public function test_customer_can_book_list_view_reschedule_and_cancel_own_appointments(): void
    {
        $user = $this->actingAsCustomer([
            'name' => 'Customer User',
            'phone' => '09125556677',
        ]);

        $this->getJson('/api/v1/customer/appointments')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $created = $this->postJson('/api/v1/customer/appointments', [
            'service_ids' => [$this->laser->id, $this->fullBody->id],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'notes' => 'Customer note',
            'first_name' => 'مینا',
            'last_name' => 'کریمی',
        ])->assertCreated();

        $created->assertJsonPath('booking_source', BookingSource::Customer->value)
            ->assertJsonPath('operator_id', null)
            ->assertJsonPath('total_amount', 1_500_000)
            ->assertJsonPath('end_time', '11:15');

        $appointmentId = $created->json('id');
        $customerId = $created->json('customer_id');
        $user->refresh();
        $this->assertSame($customerId, $user->customer_id);
        $this->assertDatabaseHas('customer_phones', [
            'customer_id' => $customerId,
            'phone' => '09125556677',
        ]);

        $this->getJson('/api/v1/customer/appointments')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $appointmentId);

        $this->getJson("/api/v1/customer/appointments/{$appointmentId}")
            ->assertOk()
            ->assertJsonPath('id', $appointmentId)
            ->assertJsonPath('history.0.action', 'created');

        // Another customer's appointment is not accessible.
        $this->actingAsAdmin();
        $other = Customer::query()->create([
            'file_number' => 9200,
            'first_name' => 'Other',
            'last_name' => 'Person',
        ]);
        $otherAppointment = $this->createAdminAppointment([
            'customer_id' => $other->id,
            'appointment_date' => '2026-12-23',
            'start_time' => '09:00',
        ]);
        $this->actingAs($user, 'sanctum');
        $this->getJson("/api/v1/customer/appointments/{$otherAppointment->id}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['appointment']);

        // Customer reschedule cannot change operator.
        $moved = $this->postJson("/api/v1/customer/appointments/{$appointmentId}/reschedule", [
            'appointment_date' => '2026-12-22',
            'start_time' => '11:00',
            'reason' => 'Changed plans',
            'operator_id' => $this->operatorOne->id,
        ])->assertOk();
        $moved->assertJsonPath('start_time', '11:00')
            ->assertJsonPath('end_time', '12:15')
            ->assertJsonPath('operator_id', null);

        $this->postJson("/api/v1/customer/appointments/{$appointmentId}/cancel", [
            'reason' => 'No longer needed',
        ])->assertOk()
            ->assertJsonPath('status', AppointmentStatus::Cancelled->value);
    }

    public function test_a_failed_public_booking_does_not_leave_an_orphan_customer(): void
    {
        $this->operatorTwo->delete();

        $first = $this->postJson('/api/v1/public/appointments', [
            'service_ids' => [$this->laser->id],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'name' => 'مینا رضایی',
            'phone' => '09121112233',
            'consent' => true,
        ])->assertCreated();

        $before = Customer::query()->count();

        $this->postJson('/api/v1/public/appointments', [
            'service_ids' => [$this->laser->id],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'name' => 'کاربر جدید',
            'phone' => '09121119999',
            'consent' => true,
        ])->assertStatus(409);

        $this->assertSame($before, Customer::query()->count());
        $this->assertDatabaseMissing('customer_phones', ['phone' => '09121119999']);
        $this->assertSame(1, Appointment::query()->count());
        $this->assertSame($first->json('customer_id'), Appointment::query()->firstOrFail()->customer_id);
    }

    public function test_customer_lifecycle_respects_policy_and_ownership(): void
    {
        $user = $this->actingAsCustomer(['phone' => '09125556678']);

        $this->postJson('/api/v1/customer/appointments', [
            'service_ids' => [$this->laser->id],
            'appointment_date' => '2026-12-20',
            'start_time' => '13:00',
        ])->assertCreated();
        $appointment = Appointment::query()->latest('id')->firstOrFail();

        $settings = app(SettingsRepository::class);
        $settings->set(SettingsRepository::MIN_CANCEL_BEFORE_MINUTES, 90);
        $settings->set(SettingsRepository::MIN_RESCHEDULE_BEFORE_MINUTES, 180);

        $this->postJson("/api/v1/customer/appointments/{$appointment->id}/cancel", [
            'reason' => 'Too late',
        ])->assertStatus(409);

        $this->postJson("/api/v1/customer/appointments/{$appointment->id}/reschedule", [
            'appointment_date' => '2026-12-20',
            'start_time' => '13:30',
        ])->assertStatus(409);

        $this->assertSame(AppointmentStatus::Booked, $appointment->fresh()->status);

        // Only customer accounts may use the customer endpoints.
        $this->actingAsAdmin();
        $this->getJson('/api/v1/customer/appointments')->assertForbidden();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/customer/appointments')->assertUnauthorized();

        // Sanity: user still linked.
        $this->assertNotNull($user->fresh()->customer_id);
    }

    public function test_admin_lifecycle_endpoints_record_history_and_enforce_transitions(): void
    {
        $admin = $this->actingAsAdmin();
        $appointment = $this->createAdminAppointment([
            'operator_id' => $this->operatorOne->id,
        ]);

        $this->postJson("/api/v1/admin/appointments/{$appointment->id}/reschedule", [
            'appointment_date' => '2026-12-22',
            'start_time' => '11:00',
            'operator_id' => $this->operatorTwo->id,
            'reason' => 'Admin moved',
        ])->assertOk()
            ->assertJsonPath('start_time', '11:00')
            ->assertJsonPath('end_time', '11:30')
            ->assertJsonPath('operator_id', $this->operatorTwo->id);

        $this->getJson("/api/v1/admin/appointments/{$appointment->id}/history")
            ->assertOk()
            ->assertJsonPath('1.action', 'rescheduled')
            ->assertJsonPath('1.old_start_time', '10:00')
            ->assertJsonPath('1.new_start_time', '11:00')
            ->assertJsonPath('1.reason', 'Admin moved')
            ->assertJsonPath('1.metadata.old_operator_id', $this->operatorOne->id)
            ->assertJsonPath('1.metadata.new_operator_id', $this->operatorTwo->id);

        $this->getJson("/api/v1/admin/appointments/{$appointment->id}")
            ->assertOk()
            ->assertJsonCount(2, 'history');

        $this->patchJson("/api/v1/admin/appointments/{$appointment->id}/operator", [
            'operator_id' => null,
        ])->assertOk()->assertJsonPath('operator_id', null);

        $this->postJson("/api/v1/admin/appointments/{$appointment->id}/complete")
            ->assertOk()
            ->assertJsonPath('status', AppointmentStatus::Completed->value);
        $this->assertDatabaseHas('appointment_histories', [
            'appointment_id' => $appointment->id,
            'action' => 'completed',
            'actor_user_id' => $admin->id,
        ]);

        // Terminal states reject further actions with 409.
        $this->postJson("/api/v1/admin/appointments/{$appointment->id}/cancel")->assertStatus(409);
        $this->postJson("/api/v1/admin/appointments/{$appointment->id}/no-show")->assertStatus(409);

        $second = $this->createAdminAppointment([
            'appointment_date' => '2026-12-23',
            'start_time' => '10:00',
        ]);
        $this->postJson("/api/v1/admin/appointments/{$second->id}/no-show")
            ->assertOk()
            ->assertJsonPath('status', AppointmentStatus::NoShow->value);
        $this->assertDatabaseHas('appointment_histories', [
            'appointment_id' => $second->id,
            'action' => 'no_show',
        ]);

        $third = $this->createAdminAppointment([
            'appointment_date' => '2026-12-24',
            'start_time' => '10:00',
        ]);
        $this->postJson("/api/v1/admin/appointments/{$third->id}/cancel", [
            'reason' => 'Clinic closed',
        ])->assertOk()
            ->assertJsonPath('status', AppointmentStatus::Cancelled->value)
            ->assertJsonPath('cancel_reason', 'Clinic closed')
            ->assertJsonPath('cancelled_by_id', $admin->id);
        $this->postJson("/api/v1/admin/appointments/{$third->id}/complete")->assertStatus(409);
    }

    public function test_admin_reschedule_and_operator_assignment_validate_conflicts_and_types(): void
    {
        $this->actingAsAdmin();
        $appointment = $this->createAdminAppointment([
            'operator_id' => $this->operatorOne->id,
            'appointment_date' => '2026-12-22',
            'start_time' => '09:00',
        ]);
        $busy = $this->createAdminAppointment([
            'operator_id' => $this->operatorTwo->id,
            'appointment_date' => '2026-12-22',
            'start_time' => '11:00',
        ]);

        $this->postJson("/api/v1/admin/appointments/{$appointment->id}/reschedule", [
            'appointment_date' => '2026-12-22',
            'start_time' => '11:00',
            'operator_id' => $this->operatorTwo->id,
        ])->assertStatus(409);

        $doctor = Personnel::factory()->ofType(PersonnelType::Doctor)->create();
        $this->postJson("/api/v1/admin/appointments/{$appointment->id}/reschedule", [
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'operator_id' => $doctor->id,
        ])->assertUnprocessable()->assertJsonValidationErrors(['operator_id']);

        // Move the first appointment onto 11:00 with operator one, leaving the
        // busy 11:00 appointment overlapping that operator.
        $this->postJson("/api/v1/admin/appointments/{$appointment->id}/reschedule", [
            'appointment_date' => '2026-12-22',
            'start_time' => '11:00',
            'operator_id' => $this->operatorOne->id,
        ])->assertOk();

        $this->patchJson("/api/v1/admin/appointments/{$busy->id}/operator", [
            'operator_id' => $this->operatorOne->id,
        ])->assertStatus(409);

        $this->patchJson("/api/v1/admin/appointments/{$busy->id}/operator", [
            'operator_id' => $doctor->id,
        ])->assertUnprocessable()->assertJsonValidationErrors(['operator_id']);

        $this->patchJson("/api/v1/admin/appointments/{$appointment->id}/operator", [
            'operator_id' => $this->operatorTwo->id,
        ])->assertStatus(409);
    }
}
