<?php

namespace Tests\Feature;

use App\Modules\Identity\Models\OtpCode;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class OtpSettingsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-12-20 12:00:00', 'Asia/Tehran'));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_otp_expiration_and_resend_cooldown_come_from_settings(): void
    {
        $settings = app(SettingsRepository::class);
        $settings->set(SettingsRepository::OTP_EXPIRATION_SECONDS, 300);
        $settings->set(SettingsRepository::OTP_RESEND_COOLDOWN_SECONDS, 60);

        $this->postJson('/api/v1/auth/request-otp', ['phone' => '09121234567'])->assertOk();
        $this->postJson('/api/v1/auth/request-otp', ['phone' => '09121234567'])->assertStatus(429);

        $otp = OtpCode::query()->firstOrFail();
        $this->assertSame(300, (int) now()->diffInSeconds($otp->expires_at));

        $settings->set(SettingsRepository::OTP_RESEND_COOLDOWN_SECONDS, 0);

        $this->postJson('/api/v1/auth/request-otp', ['phone' => '09121234567'])->assertOk();
        $this->assertSame(2, OtpCode::query()->count());
    }

    public function test_otp_max_attempts_comes_from_settings(): void
    {
        $settings = app(SettingsRepository::class);
        $settings->set(SettingsRepository::OTP_MAX_ATTEMPTS, 2);

        OtpCode::query()->create([
            'phone' => '09121234567',
            'code_hash' => Hash::make('123456'),
            'expires_at' => now()->addMinutes(5),
        ]);

        $this->postJson('/api/v1/auth/verify-otp', [
            'phone' => '09121234567',
            'code' => '000000',
        ])->assertStatus(422);

        $this->postJson('/api/v1/auth/verify-otp', [
            'phone' => '09121234567',
            'code' => '000000',
        ])->assertStatus(422);

        // Attempts reached the configured maximum; even the correct code fails.
        $this->postJson('/api/v1/auth/verify-otp', [
            'phone' => '09121234567',
            'code' => '123456',
        ])->assertStatus(422);

        $this->assertNotNull(OtpCode::query()->firstOrFail()->consumed_at);
    }
}
