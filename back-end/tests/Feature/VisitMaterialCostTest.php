<?php

namespace Tests\Feature;

use App\Modules\Customer\Models\Customer;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class VisitMaterialCostTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_a_visit_stores_the_material_cost_and_reports_profit(): void
    {
        $admin = $this->actingAsAdmin();
        $line = ServiceLine::query()->create(['name' => 'فیشیال', 'slug' => 'facial', 'sort_order' => 1]);
        $service = Service::query()->create([
            'service_line_id' => $line->id, 'name' => 'فیشیال کلاسیک', 'duration_minutes' => 45, 'price' => 500_000,
        ]);
        $customer = Customer::query()->create([
            'file_number' => 5001, 'first_name' => 'مینا', 'last_name' => 'احمدی',
        ]);

        $response = $this->postJson('/api/v1/admin/visits', [
            'customer_id' => $customer->id,
            'service_id' => $service->id,
            'expert_id' => $admin->id,
            'price' => 500_000,
            'material_cost' => 120_000,
            'performed_at' => now()->toDateTimeString(),
        ]);

        $response->assertCreated()
            ->assertJsonPath('material_cost', 120_000)
            ->assertJsonPath('profit', 380_000);

        $this->getJson('/api/v1/admin/reports/summary')
            ->assertOk()
            ->assertJsonPath('revenue', 500_000)
            ->assertJsonPath('material_cost', 120_000)
            ->assertJsonPath('profit', 380_000);

        // The per-visit ledger exposes the material cost entered for the visit.
        $this->getJson('/api/v1/admin/reports/visits')
            ->assertOk()
            ->assertJsonPath('summary.material_cost', 120_000)
            ->assertJsonPath('summary.profit', 380_000)
            ->assertJsonPath('data.0.material_cost', 120_000)
            ->assertJsonPath('data.0.profit', 380_000);
    }

    public function test_line_and_expert_reports_include_material_cost_and_profit(): void
    {
        $admin = $this->actingAsAdmin();
        $line = ServiceLine::query()->create(['name' => 'وایتنینگ', 'slug' => 'whitening', 'sort_order' => 1]);
        $service = Service::query()->create([
            'service_line_id' => $line->id, 'name' => 'وایتنینگ بدن', 'duration_minutes' => 60, 'price' => 900_000,
        ]);
        $customer = Customer::query()->create([
            'file_number' => 5002, 'first_name' => 'رها', 'last_name' => 'کریمی',
        ]);

        $this->postJson('/api/v1/admin/visits', [
            'customer_id' => $customer->id,
            'service_id' => $service->id,
            'expert_id' => $admin->id,
            'price' => 900_000,
            'material_cost' => 300_000,
            'performed_at' => now()->toDateTimeString(),
        ])->assertCreated();

        $this->getJson('/api/v1/admin/reports/lines')
            ->assertOk()
            ->assertJsonPath('lines.0.material_cost', 300_000)
            ->assertJsonPath('lines.0.profit', 600_000);

        $this->getJson('/api/v1/admin/reports/experts')
            ->assertOk()
            ->assertJsonPath('experts.0.material_cost', 300_000)
            ->assertJsonPath('experts.0.profit', 600_000);
    }
}
