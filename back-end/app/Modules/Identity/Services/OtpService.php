<?php

namespace App\Modules\Identity\Services;

use App\Models\User;
use App\Modules\Identity\Models\OtpCode;
use App\Modules\Identity\Services\Sms\SmsSender;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\Hash;

class OtpService
{
    /** Maximum OTP requests per phone per hour. */
    private const MAX_REQUESTS_PER_HOUR = 5;

    public function __construct(
        private readonly SmsSender $sms,
        private readonly SettingsRepository $settings,
    ) {}

    /**
     * Create and send a one-time code for the given phone number.
     */
    public function request(string $phone, ?string $ip): void
    {
        $settings = $this->settings->operational();

        if ($settings->otpResendCooldownSeconds > 0) {
            $recent = OtpCode::query()
                ->where('phone', $phone)
                ->where('created_at', '>', now()->subSeconds($settings->otpResendCooldownSeconds))
                ->exists();

            if ($recent) {
                $this->tooMany('برای ارسال مجدد کد، کمی صبر کنید.');
            }
        }

        $hourly = OtpCode::query()
            ->where('phone', $phone)
            ->where('created_at', '>', now()->subHour())
            ->count();

        if ($hourly >= self::MAX_REQUESTS_PER_HOUR) {
            $this->tooMany('تعداد درخواست‌های کد بیش از حد مجاز است. لطفاً بعداً تلاش کنید.');
        }

        $code = (string) random_int(100000, 999999);

        OtpCode::query()->create([
            'phone' => $phone,
            'code_hash' => Hash::make($code),
            'expires_at' => now()->addSeconds($settings->otpExpirationSeconds),
            'ip' => $ip,
        ]);

        $this->sms->send($phone, "کد ورود شما به بیوتی لانژ: {$code}");
    }

    /**
     * Verify a code and return the authenticated user, or null on failure.
     */
    public function verify(string $phone, string $code): ?User
    {
        $settings = $this->settings->operational();

        $otp = OtpCode::query()
            ->where('phone', $phone)
            ->whereNull('consumed_at')
            ->where('expires_at', '>', now())
            ->latest('id')
            ->first();

        if (! $otp) {
            return null;
        }

        if ($otp->attempts >= $settings->otpMaxAttempts) {
            $otp->update(['consumed_at' => now()]);

            return null;
        }

        if (! Hash::check($code, $otp->code_hash)) {
            $otp->increment('attempts');

            return null;
        }

        $otp->update(['consumed_at' => now()]);

        $user = User::query()->firstOrCreate(
            ['phone' => $phone],
            ['phone_verified_at' => now()],
        );

        if ($user->phone_verified_at === null) {
            $user->forceFill(['phone_verified_at' => now()])->save();
        }

        // New users are customers by default. Admin/expert roles are assigned
        // only by authorized management users.
        if ($user->roles()->count() === 0) {
            $user->assignRole('customer');
        }

        return $user;
    }

    private function tooMany(string $message): never
    {
        throw new HttpResponseException(
            response()->json(['message' => $message], 429),
        );
    }
}
