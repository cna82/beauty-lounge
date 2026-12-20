<?php

namespace App\Modules\Customer\Requests;

use App\Modules\Appointment\Support\ValidatesAppointmentLineAndOperator;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCustomerRequest extends FormRequest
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
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'national_id' => ['nullable', 'digits:10', 'unique:customers,national_id'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'birth_date' => ['nullable', 'date_format:Y-m-d'],
            'service_line_ids' => ['required', 'array', 'min:1'],
            'service_line_ids.*' => ['integer', 'exists:service_lines,id'],
            'referrer' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'file_number' => ['required', 'integer', 'min:1', 'unique:customers,file_number'],
            'phones' => ['array'],
            'phones.*.phone' => ['required', 'string', 'regex:/^(09\d{9}|0[1-8]\d{8,9})$/'],
            'phones.*.label' => ['nullable', 'string', 'max:100'],
            'phones.*.is_primary' => ['boolean'],

            // Optional first appointment.
            'appointment' => ['nullable', 'array'],
            'appointment.service_line_id' => ['nullable', 'integer', 'exists:service_lines,id'],
            'appointment.operator_id' => [
                'nullable',
                'integer',
                Rule::exists('personnel', 'id')->where(
                    fn ($query) => $query->whereNull('deleted_at'),
                ),
            ],
            'appointment.service_ids' => ['required_with:appointment', 'array', 'min:1'],
            'appointment.service_ids.*' => ['integer', 'exists:services,id'],
            'appointment.appointment_date' => ['required_with:appointment', 'date_format:Y-m-d'],
            'appointment.start_time' => ['required_with:appointment', 'date_format:H:i'],
            'appointment.total_amount' => ['nullable', 'integer', 'min:0'],
            'appointment.deposit_amount' => ['nullable', 'integer', 'min:0'],
            'appointment.deposit_date' => ['nullable', 'date_format:Y-m-d'],
            'appointment.apply_deposit' => ['boolean'],
            'appointment.use_existing_deposit' => ['boolean'],
            'appointment.notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $appointment = $this->input('appointment');
                if (is_array($appointment)) {
                    $this->validateAppointmentLineAndOperator($validator, $appointment, 'appointment.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'first_name.required' => 'نام الزامی است.',
            'last_name.required' => 'نام خانوادگی الزامی است.',
            'national_id.digits' => 'کد ملی باید ۱۰ رقم باشد.',
            'national_id.unique' => 'این کد ملی قبلاً ثبت شده است.',
            'service_line_ids.required' => 'انتخاب حداقل یک لاین برای مشتری الزامی است.',
            'service_line_ids.min' => 'انتخاب حداقل یک لاین برای مشتری الزامی است.',
            'service_line_ids.*.exists' => 'لاین انتخاب‌شده معتبر نیست.',
            'file_number.required' => 'شمارهٔ پرونده الزامی است.',
            'file_number.unique' => 'این شمارهٔ پرونده قبلاً برای مشتری دیگری ثبت شده است.',
            'phones.*.phone.regex' => 'شماره تلفن معتبر نیست.',
            'appointment.operator_id.exists' => 'اوپراتور انتخاب‌شده معتبر نیست.',
            'appointment.service_ids.required_with' => 'حداقل یک خدمت انتخاب کنید.',
            'appointment.service_ids.min' => 'حداقل یک خدمت انتخاب کنید.',
            'appointment.service_ids.*.exists' => 'خدمت انتخاب‌شده معتبر نیست.',
            'appointment.appointment_date.required_with' => 'تاریخ نوبت الزامی است.',
            'appointment.appointment_date.date_format' => 'قالب تاریخ نوبت نامعتبر است.',
            'appointment.start_time.required_with' => 'ساعت شروع نوبت الزامی است.',
            'appointment.start_time.date_format' => 'قالب ساعت شروع نوبت نامعتبر است.',
            'appointment.total_amount.min' => 'مبلغ کل نمی‌تواند منفی باشد.',
            'appointment.deposit_amount.min' => 'بیعانه نمی‌تواند منفی باشد.',
            'appointment.deposit_date.date_format' => 'قالب تاریخ بیعانه نامعتبر است.',
        ];
    }
}
