<?php

namespace Tests\Feature;

use App\Modules\Setting\Enums\SettingType;
use App\Modules\Setting\Models\Setting;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SettingsRepositoryTest extends TestCase
{
    use RefreshDatabase;

    private function repository(): SettingsRepository
    {
        return app(SettingsRepository::class);
    }

    public function test_it_exposes_operational_defaults_when_no_settings_are_stored(): void
    {
        $settings = $this->repository()->operational();

        $this->assertSame(30, $settings->slotDurationMinutes);
        $this->assertSame(7, $settings->bookingWindowDays);
        $this->assertSame(20, $settings->minCancelBeforeMinutes);
        $this->assertSame(120, $settings->minRescheduleBeforeMinutes);
        $this->assertSame(0, $settings->bufferTimeMinutes);
        $this->assertSame('Asia/Tehran', $settings->timezone);
        $this->assertSame(120, $settings->otpExpirationSeconds);
        $this->assertSame(5, $settings->otpMaxAttempts);
        $this->assertSame(60, $settings->otpResendCooldownSeconds);
        $this->assertSame(0, Setting::query()->count());
    }

    public function test_it_stores_typed_values_and_updates_existing_keys(): void
    {
        $repository = $this->repository();

        $repository->set(SettingsRepository::SLOT_DURATION_MINUTES, 45);
        $repository->set(SettingsRepository::SLOT_DURATION_MINUTES, 60);
        $repository->set(SettingsRepository::BOOKING_WINDOW_DAYS, 14);
        $repository->set(SettingsRepository::MIN_CANCEL_BEFORE_MINUTES, 30);
        $repository->set(SettingsRepository::MIN_RESCHEDULE_BEFORE_MINUTES, 180);
        $repository->set(SettingsRepository::BUFFER_TIME_MINUTES, 10);
        $repository->set(SettingsRepository::TIMEZONE, 'Asia/Tehran');
        $repository->set(SettingsRepository::OTP_EXPIRATION_SECONDS, 90);
        $repository->set(SettingsRepository::OTP_MAX_ATTEMPTS, 3);
        $repository->set(SettingsRepository::OTP_RESEND_COOLDOWN_SECONDS, 30);

        $this->assertSame(1, Setting::query()->where('key', SettingsRepository::SLOT_DURATION_MINUTES)->count());
        $this->assertSame('60', $repository->getRaw(SettingsRepository::SLOT_DURATION_MINUTES));
        $this->assertSame('NUMBER', $repository->find(SettingsRepository::SLOT_DURATION_MINUTES)?->type->value);
        $this->assertSame(14, $repository->getNumber(SettingsRepository::BOOKING_WINDOW_DAYS));
        $this->assertSame('Asia/Tehran', $repository->getString(SettingsRepository::TIMEZONE));

        $settings = $repository->operational();
        $this->assertSame(60, $settings->slotDurationMinutes);
        $this->assertSame(14, $settings->bookingWindowDays);
        $this->assertSame(30, $settings->minCancelBeforeMinutes);
        $this->assertSame(180, $settings->minRescheduleBeforeMinutes);
        $this->assertSame(10, $settings->bufferTimeMinutes);
        $this->assertSame(90, $settings->otpExpirationSeconds);
        $this->assertSame(3, $settings->otpMaxAttempts);
        $this->assertSame(30, $settings->otpResendCooldownSeconds);
    }

    public function test_it_reads_boolean_and_json_settings(): void
    {
        $repository = $this->repository();

        Setting::query()->create([
            'key' => 'feature_enabled',
            'value' => 'true',
            'type' => SettingType::Boolean,
        ]);
        Setting::query()->create([
            'key' => 'payload',
            'value' => json_encode(['a' => 1]),
            'type' => SettingType::Json,
        ]);

        $this->assertTrue($repository->getBoolean('feature_enabled'));
        $this->assertSame('{"a":1}', $repository->getRaw('payload'));
        $this->assertTrue($repository->getBoolean('missing_flag', true));
        $this->assertNull($repository->getRaw('missing_key'));
        $this->assertSame('fallback', $repository->getString('missing_key', 'fallback'));
    }
}
