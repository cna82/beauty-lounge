<?php

namespace App\Modules\Setting\Requests;

use Closure;
use DateTimeZone;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'slot_duration_minutes' => ['sometimes', 'required', 'integer', 'min:5', 'max:240'],
            'booking_window_days' => ['sometimes', 'required', 'integer', 'min:0', 'max:365'],
            'min_cancel_before_minutes' => ['sometimes', 'required', 'integer', 'min:0', 'max:10080'],
            'min_reschedule_before_minutes' => ['sometimes', 'required', 'integer', 'min:0', 'max:10080'],
            'buffer_time_minutes' => ['sometimes', 'required', 'integer', 'min:0', 'max:240'],
            'timezone' => [
                'sometimes',
                'required',
                'string',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_string($value) || ! in_array($value, timezone_identifiers_list(DateTimeZone::ALL_WITH_BC), true)) {
                        $fail('منطقه زمانی وارد شده معتبر نیست.');
                    }
                },
            ],
            'otp_expiration_seconds' => ['sometimes', 'required', 'integer', 'min:30', 'max:3600'],
            'otp_max_attempts' => ['sometimes', 'required', 'integer', 'min:1', 'max:20'],
            'otp_resend_cooldown_seconds' => ['sometimes', 'required', 'integer', 'min:0', 'max:3600'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'timezone.timezone' => 'منطقه زمانی وارد شده معتبر نیست.',
        ];
    }
}
