<?php

namespace App\Modules\Appointment\Requests;

use App\Modules\Appointment\Support\ValidatesServiceLineSelection;
use App\Modules\PublicSite\Support\Digits;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PublicAppointmentRequest extends FormRequest
{
    use ValidatesServiceLineSelection;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => Digits::normalizePhone($this->input('phone')),
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'service_line_id' => ['nullable', 'integer', 'exists:service_lines,id'],
            'service_ids' => ['required', 'array', 'min:1'],
            'service_ids.*' => [
                'integer',
                Rule::exists('services', 'id')->where(
                    fn ($query) => $query->where('is_active', true),
                ),
            ],
            'appointment_date' => ['required', 'date_format:Y-m-d'],
            'start_time' => ['required', 'date_format:H:i'],
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'regex:/^(09\d{9}|0[1-8]\d{8,9})$/'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'consent' => ['accepted'],
            'website' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $this->validateServiceLineSelection($validator, $this->all());
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'service_ids.required' => 'حداقل یک خدمت باید انتخاب شود.',
            'service_ids.min' => 'حداقل یک خدمت باید انتخاب شود.',
            'service_ids.*.exists' => 'خدمت انتخاب‌شده معتبر نیست.',
            'appointment_date.required' => 'تاریخ نوبت را وارد کنید.',
            'appointment_date.date_format' => 'قالب تاریخ نوبت نامعتبر است.',
            'start_time.required' => 'ساعت نوبت را انتخاب کنید.',
            'start_time.date_format' => 'قالب ساعت نوبت نامعتبر است.',
            'name.required' => 'نام و نام خانوادگی را وارد کنید.',
            'name.min' => 'نام و نام خانوادگی باید حداقل ۲ حرف باشد.',
            'phone.required' => 'شماره موبایل را وارد کنید.',
            'phone.regex' => 'شماره موبایل معتبر نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹',
            'consent.accepted' => 'برای ثبت نوبت باید با شرایط موافقت کنید.',
        ];
    }
}
