<?php

namespace Tests\Feature;

use App\Modules\Customer\Models\Customer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class CustomerSortTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_customers_can_be_sorted_by_file_number_ascending(): void
    {
        $this->actingAsAdmin();

        Customer::query()->create(['file_number' => 3002, 'first_name' => 'ب', 'last_name' => 'دو']);
        Customer::query()->create(['file_number' => 3001, 'first_name' => 'الف', 'last_name' => 'یک']);

        $this->getJson('/api/v1/admin/customers?sort_by=file_number&sort_dir=asc')
            ->assertOk()
            ->assertJsonPath('data.0.file_number', 3001)
            ->assertJsonPath('data.1.file_number', 3002);
    }

    public function test_customers_can_be_sorted_by_name_descending(): void
    {
        $this->actingAsAdmin();

        Customer::query()->create(['file_number' => 1, 'first_name' => 'آ', 'last_name' => 'زمانی']);
        Customer::query()->create(['file_number' => 2, 'first_name' => 'ب', 'last_name' => 'احمدی']);

        $this->getJson('/api/v1/admin/customers?sort_by=name&sort_dir=desc')
            ->assertOk()
            ->assertJsonPath('data.0.last_name', 'زمانی')
            ->assertJsonPath('data.1.last_name', 'احمدی');
    }

    public function test_unknown_sort_column_falls_back_to_newest_first(): void
    {
        $this->actingAsAdmin();

        Customer::query()->create(['file_number' => 11, 'first_name' => 'قدیمی', 'last_name' => 'یک']);
        Customer::query()->create(['file_number' => 12, 'first_name' => 'جدید', 'last_name' => 'دو']);

        $this->getJson('/api/v1/admin/customers?sort_by=password')
            ->assertOk()
            ->assertJsonPath('data.0.file_number', 12)
            ->assertJsonPath('data.1.file_number', 11);
    }
}
