<?php

namespace Tests\Feature;

use App\Modules\Customer\Models\Customer;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use App\Modules\Visit\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class ReportCustomersTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function makeLine(string $name, string $slug): ServiceLine
    {
        return ServiceLine::query()->create(['name' => $name, 'slug' => $slug, 'sort_order' => 1]);
    }

    private function makeCustomer(int $fileNumber, string $first, string $last, int $lineId): Customer
    {
        $customer = Customer::query()->create([
            'file_number' => $fileNumber,
            'first_name' => $first,
            'last_name' => $last,
        ]);

        $customer->serviceLines()->attach($lineId);

        return $customer;
    }

    public function test_customer_report_returns_rows_and_summary(): void
    {
        $admin = $this->actingAsAdmin();
        $line = $this->makeLine('لاین لیزر', 'laser');
        $service = Service::query()->create([
            'service_line_id' => $line->id, 'name' => 'لیزر مو', 'duration_minutes' => 30, 'price' => 200_000,
        ]);
        $customer = $this->makeCustomer(1, 'نگار', 'یوسفی', $line->id);

        Visit::query()->create([
            'customer_id' => $customer->id,
            'expert_id' => $admin->id,
            'service_id' => $service->id,
            'service_line_id' => $line->id,
            'price' => 200_000,
            'performed_at' => now(),
        ]);

        $this->getJson('/api/v1/admin/reports/customers')
            ->assertOk()
            ->assertJsonPath('summary.visits', 1)
            ->assertJsonPath('summary.revenue', 200_000)
            ->assertJsonPath('data.0.customer.full_name', 'نگار یوسفی')
            ->assertJsonPath('data.0.service.name', 'لیزر مو');
    }

    public function test_customer_report_filters_by_service_line(): void
    {
        $admin = $this->actingAsAdmin();
        $laser = $this->makeLine('لاین لیزر', 'laser');
        $slimming = $this->makeLine('لاین لاغری', 'slimming');
        $serviceLaser = Service::query()->create(['service_line_id' => $laser->id, 'name' => 'لیزر', 'duration_minutes' => 20, 'price' => 100_000]);
        $serviceSlim = Service::query()->create(['service_line_id' => $slimming->id, 'name' => 'لاغری', 'duration_minutes' => 20, 'price' => 100_000]);

        $a = $this->makeCustomer(1, 'الف', 'یک', $laser->id);
        $b = $this->makeCustomer(2, 'ب', 'دو', $slimming->id);

        Visit::query()->create(['customer_id' => $a->id, 'expert_id' => $admin->id, 'service_id' => $serviceLaser->id, 'service_line_id' => $laser->id, 'price' => 100_000, 'performed_at' => now()]);
        Visit::query()->create(['customer_id' => $b->id, 'expert_id' => $admin->id, 'service_id' => $serviceSlim->id, 'service_line_id' => $slimming->id, 'price' => 100_000, 'performed_at' => now()]);

        $this->getJson("/api/v1/admin/reports/customers?service_line_id={$laser->id}")
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.service_line.name', 'لاین لیزر');
    }

    public function test_expert_report_counts_new_customers_and_filters_by_line(): void
    {
        $admin = $this->actingAsAdmin();
        $laser = $this->makeLine('لاین لیزر', 'laser');
        $service = Service::query()->create(['service_line_id' => $laser->id, 'name' => 'لیزر', 'duration_minutes' => 20, 'price' => 100_000]);

        // New customer in range.
        $new = $this->makeCustomer(1, 'الف', 'یک', $laser->id);
        Visit::query()->create(['customer_id' => $new->id, 'expert_id' => $admin->id, 'service_id' => $service->id, 'service_line_id' => $laser->id, 'price' => 100_000, 'performed_at' => '2026-02-15 10:00:00']);

        // Returning customer: a visit before the range.
        $returning = $this->makeCustomer(2, 'ب', 'دو', $laser->id);
        Visit::query()->create(['customer_id' => $returning->id, 'expert_id' => $admin->id, 'service_id' => $service->id, 'service_line_id' => $laser->id, 'price' => 100_000, 'performed_at' => '2026-01-01 10:00:00']);
        Visit::query()->create(['customer_id' => $returning->id, 'expert_id' => $admin->id, 'service_id' => $service->id, 'service_line_id' => $laser->id, 'price' => 100_000, 'performed_at' => '2026-02-20 10:00:00']);

        $this->getJson("/api/v1/admin/reports/experts?from=2026-02-01&to=2026-02-28&service_line_id={$laser->id}")
            ->assertOk()
            ->assertJsonPath('experts.0.customers', 2)
            ->assertJsonPath('experts.0.new_customers', 1);
    }
}
