<?php

namespace Tests\Feature;

use App\Modules\PublicSite\Models\BookingRequest;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class PublicBookingFormTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'service' => 'laser-hair-removal',
            'name' => 'مینا رضایی',
            'phone' => '۰۹۳۵۱۲۳۴۵۶۷',
            'preferred_date' => now()->addDays(3)->toDateString(),
            'preferred_time' => '13:00',
            'notes' => 'ترجیح می‌دهم صبح باشد.',
            'consent' => true,
            'website' => '',
        ], $overrides);
    }

    private function createService(): Service
    {
        $line = ServiceLine::query()->create([
            'name' => 'لاین لیزر',
            'slug' => 'laser',
            'is_active' => true,
        ]);

        return Service::query()->create([
            'service_line_id' => $line->id,
            'name' => 'لیزر موهای زائد',
            'slug' => 'laser-hair-removal',
            'duration_minutes' => 30,
            'price' => 1500000,
            'is_active' => true,
        ]);
    }

    public function test_booking_request_is_stored_with_resolved_service_name(): void
    {
        $admin = $this->actingAsAdmin();
        $this->createService();

        $this->postJson('/api/v1/public/booking-requests', $this->payload([
            'phone' => '۰۹۳۵ ۱۲۳ ۴۵۶۷',
        ]))->assertCreated();

        $this->assertDatabaseHas('booking_requests', [
            'service' => 'laser-hair-removal',
            'service_name' => 'لیزر موهای زائد',
            'phone' => '09351234567',
            'status' => BookingRequest::STATUS_PENDING,
        ]);

        $this->assertSame(1, $admin->notifications()->count());
    }

    public function test_past_dates_are_rejected(): void
    {
        $response = $this->postJson('/api/v1/public/booking-requests', $this->payload([
            'preferred_date' => now()->subDay()->toDateString(),
        ]))->assertUnprocessable();

        $response->assertJsonValidationErrors(['preferred_date']);
        $this->assertDatabaseCount('booking_requests', 0);
    }

    public function test_dates_beyond_the_horizon_are_rejected(): void
    {
        config(['beautylounge.public_forms.booking_horizon_days' => 10]);

        $this->postJson('/api/v1/public/booking-requests', $this->payload([
            'preferred_date' => now()->addDays(11)->toDateString(),
        ]))->assertUnprocessable()->assertJsonValidationErrors(['preferred_date']);
    }

    public function test_invalid_time_is_rejected(): void
    {
        $this->postJson('/api/v1/public/booking-requests', $this->payload([
            'preferred_time' => '25:99',
        ]))->assertUnprocessable()->assertJsonValidationErrors(['preferred_time']);
    }

    public function test_honeypot_booking_is_not_persisted(): void
    {
        $this->postJson('/api/v1/public/booking-requests', $this->payload([
            'website' => 'https://spam.example',
        ]))->assertCreated();

        $this->assertDatabaseCount('booking_requests', 0);
    }

    public function test_booking_forms_share_the_public_rate_limit(): void
    {
        config(['beautylounge.public_forms.rate_limit_per_hour' => 1]);

        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.30'])
            ->postJson('/api/v1/public/booking-requests', $this->payload())
            ->assertCreated();

        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.30'])
            ->postJson('/api/v1/public/booking-requests', $this->payload())
            ->assertStatus(429);
    }
}
