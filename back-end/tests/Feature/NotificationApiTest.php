<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Notification\Services\ContractExpiryService;
use App\Modules\Personnel\Models\Personnel;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\DatabaseNotification;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class NotificationApiTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function seedNotificationFor(User $admin): DatabaseNotification
    {
        $today = CarbonImmutable::parse('2026-03-01');
        Personnel::factory()->create(['end_date' => $today->addDays(20)->toDateString()]);
        app(ContractExpiryService::class)->dispatchFor($today);

        return DatabaseNotification::query()
            ->where('notifiable_id', $admin->id)
            ->firstOrFail();
    }

    public function test_unread_count_and_mark_read(): void
    {
        $admin = $this->actingAsAdmin();
        $this->seedNotificationFor($admin);

        $this->getJson('/api/v1/admin/notifications/unread-count')
            ->assertOk()
            ->assertJsonPath('count', 1);

        $list = $this->getJson('/api/v1/admin/notifications')->assertOk();
        $id = $list->json('data.0.id');
        $this->assertFalse($list->json('data.0.read'));

        $this->postJson("/api/v1/admin/notifications/{$id}/read")
            ->assertOk()
            ->assertJsonPath('read', true);

        $this->getJson('/api/v1/admin/notifications/unread-count')->assertJsonPath('count', 0);
        $this->getJson('/api/v1/admin/notifications?filter=read')->assertJsonPath('meta.total', 1);
    }

    public function test_mark_all_read(): void
    {
        $admin = $this->actingAsAdmin();
        $this->seedNotificationFor($admin);

        $this->postJson('/api/v1/admin/notifications/read-all')->assertOk();
        $this->getJson('/api/v1/admin/notifications/unread-count')->assertJsonPath('count', 0);
    }

    public function test_cannot_read_another_users_notification(): void
    {
        $admin = $this->createAdmin(['phone' => '09120000001']);
        $other = $this->createAdmin(['phone' => '09120000002']);

        $notification = $this->seedNotificationFor($other);

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/admin/notifications/{$notification->id}/read")
            ->assertNotFound();
    }
}
