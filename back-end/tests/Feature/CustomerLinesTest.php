<?php

namespace Tests\Feature;

use App\Modules\Customer\Models\Customer;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class CustomerLinesTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function makeLine(string $name, string $slug): ServiceLine
    {
        return ServiceLine::query()->create(['name' => $name, 'slug' => $slug, 'sort_order' => 1]);
    }

    public function test_a_customer_can_be_shared_between_lines_and_keeps_a_manual_file_number(): void
    {
        $this->actingAsAdmin();
        $filler = $this->makeLine('فیلر و جوانسازی', 'filler-rejuvenation');
        $facial = $this->makeLine('فیشیال', 'facial');

        $response = $this->postJson('/api/v1/admin/customers', [
            'file_number' => 1001,
            'first_name' => 'نگار',
            'last_name' => 'یوسفی',
            'service_line_ids' => [$filler->id, $facial->id],
            'phones' => [['phone' => '09121234567', 'is_primary' => true]],
        ]);

        $response->assertCreated()
            ->assertJsonPath('file_number', 1001)
            ->assertJsonCount(2, 'service_lines')
            ->assertJsonPath('service_lines.0.name', 'فیلر و جوانسازی');

        $this->assertDatabaseHas('customer_service_line', [
            'customer_id' => $response->json('id'),
            'service_line_id' => $facial->id,
        ]);
    }

    public function test_the_file_number_is_required_and_unique(): void
    {
        $this->actingAsAdmin();
        $line = $this->makeLine('لیزر موهای زائد', 'laser-hair-removal');

        Customer::query()->create([
            'file_number' => 2000,
            'first_name' => 'سارا',
            'last_name' => 'موسوی',
        ]);

        $this->postJson('/api/v1/admin/customers', [
            'first_name' => 'بدون',
            'last_name' => 'شماره',
            'service_line_ids' => [$line->id],
        ])->assertStatus(422)->assertJsonValidationErrors(['file_number']);

        $this->postJson('/api/v1/admin/customers', [
            'file_number' => 2000,
            'first_name' => 'تکراری',
            'last_name' => 'شماره',
            'service_line_ids' => [$line->id],
        ])->assertStatus(422)->assertJsonValidationErrors(['file_number']);

        $this->postJson('/api/v1/admin/customers', [
            'file_number' => 2001,
            'first_name' => 'بدون',
            'last_name' => 'لاین',
            'service_line_ids' => [],
        ])->assertStatus(422)->assertJsonValidationErrors(['service_line_ids']);
    }

    public function test_customers_are_filtered_by_line(): void
    {
        $this->actingAsAdmin();
        $filler = $this->makeLine('فیلر و جوانسازی', 'filler-rejuvenation');
        $facial = $this->makeLine('فیشیال', 'facial');

        $fillerCustomer = Customer::query()->create([
            'file_number' => 3001, 'first_name' => 'الف', 'last_name' => 'یک',
        ]);
        $fillerCustomer->serviceLines()->attach($filler->id);

        $facialCustomer = Customer::query()->create([
            'file_number' => 3002, 'first_name' => 'ب', 'last_name' => 'دو',
        ]);
        $facialCustomer->serviceLines()->attach($facial->id);

        $this->getJson("/api/v1/admin/customers?service_line_id={$filler->id}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.file_number', 3001);
    }

    public function test_the_next_file_number_is_suggested_by_the_api(): void
    {
        $this->actingAsAdmin();

        Customer::query()->create([
            'file_number' => 4007, 'first_name' => 'آخرین', 'last_name' => 'پرونده',
        ]);

        $this->getJson('/api/v1/admin/customers/next-file-number')
            ->assertOk()
            ->assertJsonPath('file_number', 4008);
    }
}
