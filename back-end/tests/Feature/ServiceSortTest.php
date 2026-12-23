<?php

namespace Tests\Feature;

use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class ServiceSortTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function makeLine(): ServiceLine
    {
        return ServiceLine::query()->create(['name' => 'فیشیال', 'slug' => 'facial', 'sort_order' => 1]);
    }

    public function test_services_can_be_sorted_by_price_descending(): void
    {
        $this->actingAsAdmin();
        $line = $this->makeLine();

        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'ارزان',
            'duration_minutes' => 30,
            'price' => 500_000,
        ]);
        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'گران',
            'duration_minutes' => 60,
            'price' => 2_500_000,
        ]);

        $this->getJson('/api/v1/admin/services?sort_by=price&sort_dir=desc')
            ->assertOk()
            ->assertJsonPath('data.0.price', 2_500_000)
            ->assertJsonPath('data.1.price', 500_000);
    }

    public function test_services_can_be_sorted_by_duration_ascending(): void
    {
        $this->actingAsAdmin();
        $line = $this->makeLine();

        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'کوتاه',
            'duration_minutes' => 20,
            'price' => 100_000,
        ]);
        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'بلند',
            'duration_minutes' => 90,
            'price' => 100_000,
        ]);

        $this->getJson('/api/v1/admin/services?sort_by=duration_minutes&sort_dir=asc')
            ->assertOk()
            ->assertJsonPath('data.0.duration_minutes', 20)
            ->assertJsonPath('data.1.duration_minutes', 90);
    }

    public function test_unknown_sort_column_uses_the_default_sort_order(): void
    {
        $this->actingAsAdmin();
        $line = $this->makeLine();

        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'دوم',
            'duration_minutes' => 30,
            'price' => 100_000,
            'sort_order' => 2,
        ]);
        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'اول',
            'duration_minutes' => 30,
            'price' => 100_000,
            'sort_order' => 1,
        ]);

        $this->getJson('/api/v1/admin/services?sort_by=drop_table')
            ->assertOk()
            ->assertJsonPath('data.0.sort_order', 1)
            ->assertJsonPath('data.1.sort_order', 2);
    }
}
