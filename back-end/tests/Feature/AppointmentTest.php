<?php

namespace Tests\Feature;

use App\Modules\Appointment\Enums\AppointmentAction;
use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Customer\Models\Customer;
use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Scheduling\Models\WorkingHour;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class AppointmentTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-12-20 12:00:00', 'Asia/Tehran'));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function seedClinicSchedule(): void
    {
        for ($weekday = 0; $weekday <= 6; $weekday++) {
            WorkingHour::query()->create([
                'expert_id' => null,
                'weekday' => $weekday,
                'start_time' => '09:00:00',
                'end_time' => '18:00:00',
                'is_active' => true,
            ]);
        }
    }

    private function laserLine(): ServiceLine
    {
        return ServiceLine::query()->create([
            'name' => 'Laser hair removal',
            'slug' => 'laser-hair-removal',
            'sort_order' => 2,
        ]);
    }

    private function service(ServiceLine $line, string $name, int $price = 1_000_000, int $duration = 30): Service
    {
        return Service::query()->create([
            'service_line_id' => $line->id,
            'name' => $name,
            'duration_minutes' => $duration,
            'price' => $price,
        ]);
    }

    private function customer(int $fileNumber = 7000): Customer
    {
        return Customer::query()->create([
            'file_number' => $fileNumber,
            'first_name' => 'Test',
            'last_name' => 'Customer',
        ]);
    }

    public function test_creating_a_customer_with_a_laser_appointment_persists_everything(): void
    {
        $admin = $this->actingAsAdmin();
        $this->seedClinicSchedule();
        $line = $this->laserLine();
        $fullBody = $this->service($line, 'Full body laser', 1_200_000);
        $face = $this->service($line, 'Face laser', 800_000);
        $operator = Personnel::factory()->ofType(PersonnelType::Operator)->create();

        $response = $this->postJson('/api/v1/admin/customers', [
            'file_number' => 7001,
            'first_name' => 'Test',
            'last_name' => 'Customer',
            'service_line_ids' => [$line->id],
            'phones' => [['phone' => '09121234567', 'is_primary' => true]],
            'appointment' => [
                'service_line_id' => $line->id,
                'operator_id' => $operator->id,
                'service_ids' => [$fullBody->id, $face->id],
                'appointment_date' => '2026-12-22',
                'start_time' => '10:00',
                'total_amount' => 2_000_000,
                'deposit_amount' => 500_000,
                'deposit_date' => '2026-12-20',
                'apply_deposit' => true,
                'notes' => 'First visit',
            ],
        ]);

        $response->assertCreated();
        $customerId = $response->json('id');

        $this->assertDatabaseHas('appointments', [
            'customer_id' => $customerId,
            'operator_id' => $operator->id,
            'service_line_id' => $line->id,
            'start_time' => '10:00',
            'end_time' => '11:00',
            'status' => AppointmentStatus::Booked->value,
            'booking_source' => BookingSource::Admin->value,
            'created_by_id' => $admin->id,
            'total_amount' => 2_000_000,
            'deposit_amount' => 500_000,
            'apply_deposit' => true,
            'notes' => 'First visit',
        ]);

        $appointment = Appointment::query()->where('customer_id', $customerId)->firstOrFail();

        $this->assertDatabaseHas('appointment_service', [
            'appointment_id' => $appointment->id,
            'service_id' => $fullBody->id,
            'service_name' => 'Full body laser',
            'price' => 1_200_000,
            'duration_minutes' => 30,
        ]);
        $this->assertDatabaseHas('appointment_service', [
            'appointment_id' => $appointment->id,
            'service_id' => $face->id,
            'service_name' => 'Face laser',
            'price' => 800_000,
            'duration_minutes' => 30,
        ]);
        $this->assertDatabaseHas('appointment_histories', [
            'appointment_id' => $appointment->id,
            'action' => AppointmentAction::Created->value,
            'actor_user_id' => $admin->id,
            'new_date' => '2026-12-22',
            'new_start_time' => '10:00',
            'new_end_time' => '11:00',
        ]);

        $this->getJson("/api/v1/admin/appointments?customer_id={$customerId}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.appointment_date', '2026-12-22')
            ->assertJsonPath('data.0.start_time', '10:00')
            ->assertJsonPath('data.0.end_time', '11:00')
            ->assertJsonPath('data.0.status', AppointmentStatus::Booked->value)
            ->assertJsonPath('data.0.booking_source', BookingSource::Admin->value)
            ->assertJsonPath('data.0.deposit_date', '2026-12-20')
            ->assertJsonPath('data.0.payable_amount', 1_500_000)
            ->assertJsonPath('data.0.operator.full_name', $operator->fullName())
            ->assertJsonPath('data.0.services.0.name', 'Full body laser')
            ->assertJsonPath('data.0.services.1.name', 'Face laser')
            ->assertJsonPath('data.0.service_line.name', 'Laser hair removal');
    }

    public function test_an_unapplied_deposit_remains_available_for_the_next_appointment(): void
    {
        $this->actingAsAdmin();
        $this->seedClinicSchedule();
        $line = $this->laserLine();
        $service = $this->service($line, 'Face laser', 1_000_000);
        Personnel::factory()->ofType(PersonnelType::Operator)->create();
        $customer = $this->customer(7002);

        $first = $this->postJson('/api/v1/admin/appointments', [
            'customer_id' => $customer->id,
            'service_line_id' => $line->id,
            'service_ids' => [$service->id],
            'appointment_date' => '2026-12-21',
            'start_time' => '09:00',
            'total_amount' => 1_000_000,
            'deposit_amount' => 300_000,
            'deposit_date' => '2026-12-19',
            'apply_deposit' => false,
        ])->assertCreated();

        $first->assertJsonPath('payable_amount', 1_000_000)
            ->assertJsonPath('deposit_consumed_by_id', null);

        $second = $this->postJson('/api/v1/admin/appointments', [
            'customer_id' => $customer->id,
            'service_line_id' => $line->id,
            'service_ids' => [$service->id],
            'appointment_date' => '2026-12-24',
            'start_time' => '10:00',
            'total_amount' => 800_000,
            'deposit_amount' => 300_000,
            'apply_deposit' => true,
            'use_existing_deposit' => true,
        ])->assertCreated();

        // Total is always recomputed from selected services (1,000,000).
        $second->assertJsonPath('payable_amount', 700_000)
            ->assertJsonPath('total_amount', 1_000_000)
            ->assertJsonPath('apply_deposit', true);

        $this->assertDatabaseHas('appointments', [
            'id' => $first->json('id'),
            'deposit_consumed_by_id' => $second->json('id'),
        ]);
    }

    public function test_appointments_validate_amounts_services_and_the_operator_type(): void
    {
        $this->actingAsAdmin();
        $this->seedClinicSchedule();
        $line = $this->laserLine();
        $this->service($line, 'Face laser');
        $doctor = Personnel::factory()->ofType(PersonnelType::Doctor)->create();
        $customer = $this->customer(7003);

        $this->postJson('/api/v1/admin/appointments', [
            'customer_id' => $customer->id,
            'service_line_id' => $line->id,
            'operator_id' => $doctor->id,
            'service_ids' => [],
            'appointment_date' => '2026-12-22',
            'start_time' => '10:00',
            'total_amount' => -5,
            'deposit_amount' => -1,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['operator_id', 'service_ids', 'total_amount', 'deposit_amount']);

        $this->assertSame(0, Appointment::query()->count());
    }

    public function test_an_appointment_can_be_updated_and_deleted(): void
    {
        $this->actingAsAdmin();
        $this->seedClinicSchedule();
        $line = $this->laserLine();
        $first = $this->service($line, 'Face laser', 800_000);
        $second = $this->service($line, 'Full body laser', 1_200_000);
        Personnel::factory()->ofType(PersonnelType::Operator)->create();
        $customer = $this->customer(7004);

        $created = $this->postJson('/api/v1/admin/appointments', [
            'customer_id' => $customer->id,
            'service_line_id' => $line->id,
            'service_ids' => [$first->id],
            'appointment_date' => '2026-12-23',
            'start_time' => '09:00',
            'total_amount' => 800_000,
            'deposit_amount' => 0,
        ])->assertCreated();

        $id = $created->json('id');

        $this->patchJson("/api/v1/admin/appointments/{$id}", [
            'service_ids' => [$second->id],
            'total_amount' => 1_200_000,
            'deposit_amount' => 200_000,
            'apply_deposit' => true,
        ])->assertOk()
            ->assertJsonPath('services.0.name', 'Full body laser')
            ->assertJsonPath('total_amount', 1_200_000)
            ->assertJsonPath('payable_amount', 1_000_000);

        $this->assertDatabaseHas('appointment_service', [
            'appointment_id' => $id,
            'service_id' => $second->id,
            'service_name' => 'Full body laser',
            'price' => 1_200_000,
        ]);
        $this->assertDatabaseMissing('appointment_service', [
            'appointment_id' => $id,
            'service_id' => $first->id,
        ]);

        $this->deleteJson("/api/v1/admin/appointments/{$id}")->assertOk();
        $this->assertDatabaseMissing('appointments', ['id' => $id]);
    }
}
