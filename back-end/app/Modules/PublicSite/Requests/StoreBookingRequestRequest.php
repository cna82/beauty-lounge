<?php

namespace App\Modules\PublicSite\Requests;

use App\Modules\PublicSite\Support\Digits;
use Illuminate\Foundation\Http\FormRequest;

class StoreBookingRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => Digits::normalizePhone($this->input('phone')),
            'preferred_date' => Digits::toLatin($this->input('preferred_date')),
            'preferred_time' => Digits::toLatin($this->input('preferred_time')),
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $horizon = (int) config('beautylounge.public_forms.booking_horizon_days', 90);

        return [
            'service' => ['required', 'string', 'max:120'],
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'phone' => ['required', 'string', 'regex:/^(09\d{9}|0[1-8]\d{8,9})$/'],
            'preferred_date' => [
                'required',
                'date_format:Y-m-d',
                'after_or_equal:'.now()->toDateString(),
                'before_or_equal:'.now()->addDays($horizon)->toDateString(),
            ],
            'preferred_time' => ['required', 'regex:/^([01]\d|2[0-3]):[0-5]\d$/'],
            'notes' => ['nullable', 'string', 'max:600'],
            'consent' => ['accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $horizon = (int) config('beautylounge.public_forms.booking_horizon_days', 90);

        return [
            'service.required' => 'یک خدمت را انتخاب کنید.',
            'name.required' => 'نام و نام خانوادگی را وارد کنید.',
            'name.min' => 'نام و نام خانوادگی را کامل وارد کنید.',
            'phone.required' => 'شمارهٔ تماس را وارد کنید.',
            'phone.regex' => 'شمارهٔ تماس معتبر نیست؛ نمونه: ۰۹۱۲۱۲۳۴۵۶۷',
            'preferred_date.required' => 'تاریخ را از تقویم انتخاب کنید.',
            'preferred_date.date_format' => 'تاریخ انتخاب‌شده معتبر نیست.',
            'preferred_date.after_or_equal' => 'تاریخ انتخابی نمی‌تواند در گذشته باشد.',
            'preferred_date.before_or_equal' => "تاریخ انتخابی باید حداکثر {$horizon} روز آینده باشد.",
            'preferred_time.required' => 'ساعت را انتخاب کنید.',
            'preferred_time.regex' => 'ساعت انتخاب‌شده معتبر نیست.',
            'notes.max' => 'توضیحات حداکثر ۶۰۰ حرف است.',
            'consent.accepted' => 'برای ارسال، تأیید حریم خصوصی لازم است.',
        ];
    }
}
