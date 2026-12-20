<?php

namespace App\Modules\Setting\Repositories;

use App\Modules\Setting\Data\OperationalSettings;
use App\Modules\Setting\Enums\SettingType;
use App\Modules\Setting\Models\Setting;
use Illuminate\Database\Eloquent\Collection;

/**
 * Typed access to the `settings` table with safe defaults. All setting keys
 * live here so scheduling, availability and OTP flows never hardcode strings.
 */
class SettingsRepository
{
    public const SLOT_DURATION_MINUTES = 'slot_duration_minutes';

    public const BOOKING_WINDOW_DAYS = 'booking_window_days';

    public const MIN_CANCEL_BEFORE_MINUTES = 'min_cancel_before_minutes';

    public const MIN_RESCHEDULE_BEFORE_MINUTES = 'min_reschedule_before_minutes';

    public const BUFFER_TIME_MINUTES = 'buffer_time_minutes';

    public const TIMEZONE = 'timezone';

    public const OTP_EXPIRATION_SECONDS = 'otp_expiration_seconds';

    public const OTP_MAX_ATTEMPTS = 'otp_max_attempts';

    public const OTP_RESEND_COOLDOWN_SECONDS = 'otp_resend_cooldown_seconds';

    /**
     * @var array<string, array{type: SettingType, default: string}>
     */
    private const DEFINITIONS = [
        self::SLOT_DURATION_MINUTES => ['type' => SettingType::Number, 'default' => '30'],
        self::BOOKING_WINDOW_DAYS => ['type' => SettingType::Number, 'default' => '7'],
        self::MIN_CANCEL_BEFORE_MINUTES => ['type' => SettingType::Number, 'default' => '20'],
        self::MIN_RESCHEDULE_BEFORE_MINUTES => ['type' => SettingType::Number, 'default' => '120'],
        self::BUFFER_TIME_MINUTES => ['type' => SettingType::Number, 'default' => '0'],
        self::TIMEZONE => ['type' => SettingType::StringType, 'default' => 'Asia/Tehran'],
        self::OTP_EXPIRATION_SECONDS => ['type' => SettingType::Number, 'default' => '120'],
        self::OTP_MAX_ATTEMPTS => ['type' => SettingType::Number, 'default' => '5'],
        self::OTP_RESEND_COOLDOWN_SECONDS => ['type' => SettingType::Number, 'default' => '60'],
    ];

    /**
     * @return array<int, string>
     */
    public static function knownKeys(): array
    {
        return array_keys(self::DEFINITIONS);
    }

    public static function typeFor(string $key): SettingType
    {
        return self::DEFINITIONS[$key]['type'] ?? SettingType::StringType;
    }

    public static function defaultFor(string $key): ?string
    {
        return self::DEFINITIONS[$key]['default'] ?? null;
    }

    /**
     * @return array<string, SettingType>
     */
    public static function keyTypes(): array
    {
        $types = [];
        foreach (self::DEFINITIONS as $key => $definition) {
            $types[$key] = $definition['type'];
        }

        return $types;
    }

    /**
     * @return Collection<int, Setting>
     */
    public function all(): Collection
    {
        return Setting::query()->orderBy('key')->get();
    }

    public function find(string $key): ?Setting
    {
        return Setting::query()->where('key', $key)->first();
    }

    public function getRaw(string $key): ?string
    {
        return $this->find($key)?->value;
    }

    public function getString(string $key, ?string $fallback = null): ?string
    {
        return $this->getRaw($key) ?? self::defaultFor($key) ?? $fallback;
    }

    public function getNumber(string $key, ?int $fallback = null): ?int
    {
        $default = $fallback ?? (self::defaultFor($key) !== null ? (int) self::defaultFor($key) : null);
        $raw = $this->getRaw($key);

        if ($raw === null) {
            return $default;
        }

        return is_numeric($raw) ? (int) $raw : $default;
    }

    public function getBoolean(string $key, ?bool $fallback = null): ?bool
    {
        $default = $fallback;
        if ($default === null && self::defaultFor($key) !== null) {
            $default = self::defaultFor($key) === 'true';
        }

        $raw = $this->getRaw($key);
        if ($raw === null) {
            return $default;
        }

        return filter_var($raw, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? $default;
    }

    /**
     * @param  mixed  $value  string|int|float|bool|array<string, mixed>|null
     */
    public function set(string $key, mixed $value): Setting
    {
        $type = self::typeFor($key);
        $stored = $this->serialize($value, $type);

        return Setting::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $stored, 'type' => $type],
        );
    }

    /**
     * Remove stored overrides so every operational setting falls back to its
     * documented default again.
     */
    public function reset(): void
    {
        Setting::query()->whereIn('key', self::knownKeys())->delete();
    }

    public function operational(): OperationalSettings
    {
        return new OperationalSettings(
            slotDurationMinutes: max(1, $this->getNumber(self::SLOT_DURATION_MINUTES) ?? 30),
            bookingWindowDays: max(0, $this->getNumber(self::BOOKING_WINDOW_DAYS) ?? 7),
            minCancelBeforeMinutes: max(0, $this->getNumber(self::MIN_CANCEL_BEFORE_MINUTES) ?? 20),
            minRescheduleBeforeMinutes: max(0, $this->getNumber(self::MIN_RESCHEDULE_BEFORE_MINUTES) ?? 120),
            bufferTimeMinutes: max(0, $this->getNumber(self::BUFFER_TIME_MINUTES) ?? 0),
            timezone: $this->getString(self::TIMEZONE) ?: 'Asia/Tehran',
            otpExpirationSeconds: max(1, $this->getNumber(self::OTP_EXPIRATION_SECONDS) ?? 120),
            otpMaxAttempts: max(1, $this->getNumber(self::OTP_MAX_ATTEMPTS) ?? 5),
            otpResendCooldownSeconds: max(0, $this->getNumber(self::OTP_RESEND_COOLDOWN_SECONDS) ?? 60),
        );
    }

    private function serialize(mixed $value, SettingType $type): string
    {
        if ($type === SettingType::Json) {
            return is_string($value) ? $value : (string) json_encode($value, JSON_UNESCAPED_UNICODE);
        }

        if ($type === SettingType::Boolean) {
            return filter_var($value, FILTER_VALIDATE_BOOLEAN) ? 'true' : 'false';
        }

        if (is_array($value)) {
            return (string) json_encode($value, JSON_UNESCAPED_UNICODE);
        }

        return $value === null ? '' : (string) $value;
    }
}
