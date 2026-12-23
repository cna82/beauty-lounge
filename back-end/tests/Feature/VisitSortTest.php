<?php

namespace Tests\Feature;

use App\Modules\Customer\Models\Customer;
use App\Modules\Visit\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class VisitSortTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_visits_can_be_sorted_by_price_and_profit(): void
    {
        $this->actingAsAdmin();
        $customer = Customer::query()->create([
            'file_number' => 7001,
            'first_name' => 'سارا',
            'last_name' => 'موسوی',
        ]);

        Visit::query()->create([
            'customer_id' => $customer->id,
            'price' => 800_000,
            'material_cost' => 300_000,
            'performed_at' => '2026-12-10 10:00:00',
        ]);
        Visit::query()->create([
            'customer_id' => $customer->id,
            'price' => 2_000_000,
            'material_cost' => 200_000,
            'performed_at' => '2026-12-11 10:00:00',
        ]);

        $this->getJson('/api/v1/admin/visits?sort_by=price&sort_dir=desc')
            ->assertOk()
            ->assertJsonPath('data.0.price', 2_000_000)
            ->assertJsonPath('data.1.price', 800_000);

        $this->getJson('/api/v1/admin/visits?sort_by=profit&sort_dir=desc')
            ->assertOk()
            ->assertJsonPath('data.0.price', 2_000_000)
            ->assertJsonPath('data.1.price', 800_000);
    }

    public function test_unknown_sort_column_uses_the_default_order(): void
    {
        $this->actingAsAdmin();
        $customer = Customer::query()->create([
            'file_number' => 7002,
            'first_name' => 'مریم',
            'last_name' => 'رضایی',
        ]);

        Visit::query()->create([
            'customer_id' => $customer->id,
            'price' => 100_000,
            'performed_at' => '2026-12-10 10:00:00',
        ]);
        Visit::query()->create([
            'customer_id' => $customer->id,
            'price' => 100_000,
            'performed_at' => '2026-12-15 10:00:00',
        ]);

        $response = $this->getJson('/api/v1/admin/visits?sort_by=drop_table')
            ->assertOk();

        $this->assertSame('2026-12-15', substr((string) $response->json('data.0.performed_at'), 0, 10));
    }
}
