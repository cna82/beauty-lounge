<?php

namespace Tests\Feature;

use App\Modules\Setting\Enums\SettingType;
use App\Modules\Setting\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class SettingsApiTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_admin_can_read_default_operational_settings(): void
    {
        $this->actingAsAdmin();

        $this->getJson('/api/v1/admin/settings')
            ->assertOk()
            ->assertJsonPath('data.slot_duration_minutes', 30)
            ->assertJsonPath('data.booking_window_days', 7)
            ->assertJsonPath('data.min_cancel_before_minutes', 20)
            ->assertJsonPath('data.min_reschedule_before_minutes', 120)
            ->assertJsonPath('data.buffer_time_minutes', 0)
            ->assertJsonPath('data.timezone', 'Asia/Tehran')
            ->assertJsonPath('data.otp_expiration_seconds', 120)
            ->assertJsonPath('data.otp_max_attempts', 5)
            ->assertJsonPath('data.otp_resend_cooldown_seconds', 60);
    }

    public function test_admin_can_update_settings_partially_and_values_are_typed(): void
    {
        $this->actingAsAdmin();

        $this->putJson('/api/v1/admin/settings', [
            'slot_duration_minutes' => 45,
            'booking_window_days' => 10,
            'min_cancel_before_minutes' => 30,
            'min_reschedule_before_minutes' => 180,
            'buffer_time_minutes' => 10,
            'timezone' => 'UTC',
            'otp_expiration_seconds' => 180,
            'otp_max_attempts' => 3,
            'otp_resend_cooldown_seconds' => 30,
        ])->assertOk()
            ->assertJsonPath('data.slot_duration_minutes', 45)
            ->assertJsonPath('data.booking_window_days', 10)
            ->assertJsonPath('data.min_cancel_before_minutes', 30)
            ->assertJsonPath('data.min_reschedule_before_minutes', 180)
            ->assertJsonPath('data.buffer_time_minutes', 10)
            ->assertJsonPath('data.timezone', 'UTC')
            ->assertJsonPath('data.otp_expiration_seconds', 180)
            ->assertJsonPath('data.otp_max_attempts', 3)
            ->assertJsonPath('data.otp_resend_cooldown_seconds', 30);

        $this->assertDatabaseHas('settings', [
            'key' => 'slot_duration_minutes',
            'value' => '45',
            'type' => SettingType::Number->value,
        ]);

        // Partial update keeps the other stored values.
        $this->putJson('/api/v1/admin/settings', [
            'slot_duration_minutes' => 20,
        ])->assertOk()
            ->assertJsonPath('data.slot_duration_minutes', 20)
            ->assertJsonPath('data.booking_window_days', 10);

        $this->getJson('/api/v1/admin/settings')
            ->assertOk()
            ->assertJsonPath('data.slot_duration_minutes', 20)
            ->assertJsonPath('data.timezone', 'UTC');
    }

    public function test_settings_update_validates_bounds_and_timezone(): void
    {
        $this->actingAsAdmin();

        $this->putJson('/api/v1/admin/settings', [
            'slot_duration_minutes' => 0,
            'booking_window_days' => -1,
            'min_cancel_before_minutes' => -5,
            'min_reschedule_before_minutes' => -5,
            'buffer_time_minutes' => -1,
            'timezone' => 'Not/AZone',
            'otp_expiration_seconds' => 0,
            'otp_max_attempts' => 0,
            'otp_resend_cooldown_seconds' => -1,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors([
                'slot_duration_minutes',
                'booking_window_days',
                'min_cancel_before_minutes',
                'min_reschedule_before_minutes',
                'buffer_time_minutes',
                'timezone',
                'otp_expiration_seconds',
                'otp_max_attempts',
                'otp_resend_cooldown_seconds',
            ]);

        $this->assertSame(0, Setting::query()->count());
    }

    public function test_admin_can_reset_settings_to_defaults(): void
    {
        $this->actingAsAdmin();

        $this->putJson('/api/v1/admin/settings', [
            'slot_duration_minutes' => 45,
            'timezone' => 'UTC',
        ])->assertOk();

        $this->postJson('/api/v1/admin/settings/reset')
            ->assertOk()
            ->assertJsonPath('data.slot_duration_minutes', 30)
            ->assertJsonPath('data.timezone', 'Asia/Tehran');

        $this->assertSame(0, Setting::query()->count());
    }

    public function test_settings_endpoints_require_admin_authentication(): void
    {
        $this->getJson('/api/v1/admin/settings')->assertUnauthorized();
    }
}
