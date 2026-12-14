<?php

namespace Tests\Feature;

use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicServiceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_services_endpoint_returns_only_active_services(): void
    {
        $line = ServiceLine::query()->create([
            'name' => 'لاین لیزر',
            'slug' => 'laser',
            'is_active' => true,
        ]);

        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'لیزر موهای زائد',
            'slug' => 'laser-hair-removal',
            'duration_minutes' => 30,
            'price' => 1500000,
            'is_active' => true,
        ]);

        Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'خدمت غیرفعال',
            'slug' => 'inactive-service',
            'duration_minutes' => 30,
            'price' => 1,
            'is_active' => false,
        ]);

        $response = $this->getJson('/api/v1/public/services')
            ->assertOk()
            ->assertJsonCount(1);

        $response->assertJsonPath('0.slug', 'laser-hair-removal');
        $response->assertJsonPath('0.title', 'لیزر موهای زائد');
        $response->assertJsonPath('0.price', 1500000);
        $response->assertJsonPath('0.service_line.slug', 'laser');
    }

    public function test_public_services_endpoint_is_empty_without_services(): void
    {
        $this->getJson('/api/v1/public/services')
            ->assertOk()
            ->assertJsonCount(0);
    }
}
