<?php

namespace Tests\Feature;

use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class ApiCacheHeadersTest extends TestCase
{
    use InteractsWithAdmin;
    use RefreshDatabase;

    public function test_admin_api_responses_are_not_cacheable(): void
    {
        $this->actingAsAdmin();

        $response = $this->getJson('/api/v1/admin/me')->assertOk();

        $this->assertStringContainsString(
            'no-store',
            (string) $response->headers->get('Cache-Control'),
        );
    }

    public function test_public_api_responses_keep_normal_cache_headers(): void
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

        $response = $this->getJson('/api/v1/public/services')->assertOk();

        $this->assertStringNotContainsString(
            'no-store',
            (string) $response->headers->get('Cache-Control'),
        );
    }
}
