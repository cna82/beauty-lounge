<?php

namespace App\Modules\Appointment\Requests;

use App\Modules\Appointment\Support\ValidatesServiceLineSelection;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CustomerAppointmentRequest extends FormRequest
{
    use ValidatesServiceLineSelection;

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
            'notes' => ['nullable', 'string', 'max:2000'],
            'first_name' => ['nullable', 'string', 'max:80'],
            'last_name' => ['nullable', 'string', 'max:80'],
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
        ];
    }
}
