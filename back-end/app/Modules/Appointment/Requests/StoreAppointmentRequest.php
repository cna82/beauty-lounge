<?php

namespace App\Modules\Appointment\Requests;

use App\Modules\Appointment\Support\ValidatesAppointmentLineAndOperator;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAppointmentRequest extends FormRequest
{
    use ValidatesAppointmentLineAndOperator;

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
            'customer_id' => ['required', 'integer', 'exists:customers,id'],
            'service_line_id' => ['nullable', 'integer', 'exists:service_lines,id'],
            'operator_id' => [
                'nullable',
                'integer',
                Rule::exists('personnel', 'id')->where(
                    fn ($query) => $query->whereNull('deleted_at'),
                ),
            ],
            'service_ids' => ['required', 'array', 'min:1'],
            'service_ids.*' => ['integer', 'exists:services,id'],
            'appointment_date' => ['required', 'date_format:Y-m-d'],
            'start_time' => ['required', 'date_format:H:i'],
            'total_amount' => ['nullable', 'integer', 'min:0'],
            'deposit_amount' => ['nullable', 'integer', 'min:0'],
            'deposit_date' => ['nullable', 'date_format:Y-m-d'],
            'apply_deposit' => ['boolean'],
            'use_existing_deposit' => ['boolean'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $this->validateAppointmentLineAndOperator($validator, $this->all());
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'customer_id.required' => 'انتخاب مشتری الزامی است.',
            'customer_id.exists' => 'مشتری انتخاب‌شده معتبر نیست.',
            'operator_id.exists' => 'اوپراتور انتخاب‌شده معتبر نیست.',
            'service_ids.required' => 'حداقل یک خدمت انتخاب کنید.',
            'service_ids.min' => 'حداقل یک خدمت انتخاب کنید.',
            'service_ids.*.exists' => 'خدمت انتخاب‌شده معتبر نیست.',
            'appointment_date.required' => 'تاریخ نوبت الزامی است.',
            'appointment_date.date_format' => 'قالب تاریخ نوبت نامعتبر است.',
            'start_time.required' => 'ساعت شروع نوبت الزامی است.',
            'start_time.date_format' => 'قالب ساعت شروع نوبت نامعتبر است.',
            'total_amount.min' => 'مبلغ کل نمی‌تواند منفی باشد.',
            'deposit_amount.min' => 'بیعانه نمی‌تواند منفی باشد.',
            'deposit_date.date_format' => 'قالب تاریخ بیعانه نامعتبر است.',
        ];
    }
}
