<?php

namespace Tests\Feature;

use App\Modules\PublicSite\Models\BookingRequest;
use App\Modules\PublicSite\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class PublicInboxApiTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_public_inbox_requires_an_admin(): void
    {
        $this->getJson('/api/v1/admin/contact-messages')->assertUnauthorized();
        $this->getJson('/api/v1/admin/booking-requests')->assertUnauthorized();
    }

    public function test_admin_can_list_filter_and_mark_contact_messages_read(): void
    {
        $this->actingAsAdmin();

        $unread = ContactMessage::factory()->create();
        ContactMessage::factory()->create(['is_read' => true, 'read_at' => now()]);

        $this->getJson('/api/v1/admin/contact-messages')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/v1/admin/contact-messages?filter=unread')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $unread->id);

        $this->getJson('/api/v1/admin/contact-messages/unread-count')
            ->assertOk()
            ->assertJsonPath('count', 1);

        $this->postJson("/api/v1/admin/contact-messages/{$unread->id}/read")
            ->assertOk()
            ->assertJsonPath('is_read', true);

        $this->getJson('/api/v1/admin/contact-messages/unread-count')->assertJsonPath('count', 0);
    }

    public function test_admin_can_mark_all_contact_messages_read(): void
    {
        $this->actingAsAdmin();
        ContactMessage::factory()->count(3)->create();

        $this->postJson('/api/v1/admin/contact-messages/read-all')->assertOk();

        $this->assertDatabaseCount('contact_messages', 3);
        $this->assertSame(0, ContactMessage::query()->where('is_read', false)->count());
    }

    public function test_admin_can_update_booking_status_and_mark_read(): void
    {
        $this->actingAsAdmin();
        $booking = BookingRequest::factory()->create();

        $this->patchJson("/api/v1/admin/booking-requests/{$booking->id}/status", [
            'status' => BookingRequest::STATUS_CONFIRMED,
        ])->assertOk()->assertJsonPath('status', BookingRequest::STATUS_CONFIRMED);

        $this->postJson("/api/v1/admin/booking-requests/{$booking->id}/read")
            ->assertOk()
            ->assertJsonPath('is_read', true);
    }

    public function test_booking_status_must_be_known(): void
    {
        $this->actingAsAdmin();
        $booking = BookingRequest::factory()->create();

        $this->patchJson("/api/v1/admin/booking-requests/{$booking->id}/status", [
            'status' => 'archived',
        ])->assertUnprocessable()->assertJsonValidationErrors(['status']);
    }
}
