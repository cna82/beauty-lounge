<?php

namespace App\Modules\Setting\Data;

final readonly class OperationalSettings
{
    public function __construct(
        public int $slotDurationMinutes = 30,
        public int $bookingWindowDays = 7,
        public int $minCancelBeforeMinutes = 20,
        public int $minRescheduleBeforeMinutes = 120,
        public int $bufferTimeMinutes = 0,
        public string $timezone = 'Asia/Tehran',
        public int $otpExpirationSeconds = 120,
        public int $otpMaxAttempts = 5,
        public int $otpResendCooldownSeconds = 60,
    ) {}

    /**
     * @return array<string, int|string>
     */
    public function toArray(): array
    {
        return [
            'slot_duration_minutes' => $this->slotDurationMinutes,
            'booking_window_days' => $this->bookingWindowDays,
            'min_cancel_before_minutes' => $this->minCancelBeforeMinutes,
            'min_reschedule_before_minutes' => $this->minRescheduleBeforeMinutes,
            'buffer_time_minutes' => $this->bufferTimeMinutes,
            'timezone' => $this->timezone,
            'otp_expiration_seconds' => $this->otpExpirationSeconds,
            'otp_max_attempts' => $this->otpMaxAttempts,
            'otp_resend_cooldown_seconds' => $this->otpResendCooldownSeconds,
        ];
    }
}
