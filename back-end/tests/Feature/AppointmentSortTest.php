<?php

namespace Tests\Feature;

use App\Modules\Appointment\Models\Appointment;
use App\Modules\Customer\Models\Customer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class AppointmentSortTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function makeCustomer(): Customer
    {
        return Customer::query()->create([
            'file_number' => 9001,
            'first_name' => 'مریم',
            'last_name' => 'رضایی',
        ]);
    }

    public function test_appointments_can_be_sorted_by_total_amount_descending(): void
    {
        $this->actingAsAdmin();
        $customer = $this->makeCustomer();

        Appointment::query()->create([
            'customer_id' => $customer->id,
            'appointment_date' => '2026-12-20',
            'start_time' => '09:00',
            'end_time' => '09:30',
            'total_amount' => 1_000_000,
        ]);
        Appointment::query()->create([
            'customer_id' => $customer->id,
            'appointment_date' => '2026-12-20',
            'start_time' => '10:00',
            'end_time' => '10:30',
            'total_amount' => 5_000_000,
        ]);

        $this->getJson('/api/v1/admin/appointments?sort_by=total_amount&sort_dir=desc')
            ->assertOk()
            ->assertJsonPath('data.0.total_amount', 5_000_000)
            ->assertJsonPath('data.1.total_amount', 1_000_000);
    }

    public function test_appointments_can_be_sorted_by_appointment_date_ascending(): void
    {
        $this->actingAsAdmin();
        $customer = $this->makeCustomer();

        Appointment::query()->create([
            'customer_id' => $customer->id,
            'appointment_date' => '2026-12-22',
            'start_time' => '09:00',
            'end_time' => '09:30',
            'total_amount' => 0,
        ]);
        Appointment::query()->create([
            'customer_id' => $customer->id,
            'appointment_date' => '2026-12-18',
            'start_time' => '11:00',
            'end_time' => '11:30',
            'total_amount' => 0,
        ]);

        $this->getJson('/api/v1/admin/appointments?sort_by=appointment_date&sort_dir=asc')
            ->assertOk()
            ->assertJsonPath('data.0.appointment_date', '2026-12-18')
            ->assertJsonPath('data.1.appointment_date', '2026-12-22');
    }

    public function test_unknown_sort_column_and_status_filter_are_ignored_safely(): void
    {
        $this->actingAsAdmin();
        $customer = $this->makeCustomer();

        Appointment::query()->create([
            'customer_id' => $customer->id,
            'appointment_date' => '2026-12-18',
            'start_time' => '09:00',
            'end_time' => '09:30',
            'total_amount' => 0,
        ]);
        Appointment::query()->create([
            'customer_id' => $customer->id,
            'appointment_date' => '2026-12-22',
            'start_time' => '09:00',
            'end_time' => '09:30',
            'total_amount' => 0,
        ]);

        $this->getJson('/api/v1/admin/appointments?sort_by=password&status=not-a-status')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.appointment_date', '2026-12-22');
    }
}
