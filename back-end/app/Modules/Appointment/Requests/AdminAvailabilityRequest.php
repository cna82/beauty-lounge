<?php

namespace App\Modules\Appointment\Requests;

use App\Modules\Appointment\Support\ValidatesServiceLineSelection;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AdminAvailabilityRequest extends FormRequest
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
            'service_line_id' => ['required', 'integer', 'exists:service_lines,id'],
            'appointment_date' => ['required', 'date_format:Y-m-d'],
            'service_ids' => ['nullable', 'array', 'min:1'],
            'service_ids.*' => ['integer', 'exists:services,id'],
            'operator_id' => [
                'nullable',
                'integer',
                Rule::exists('personnel', 'id')->where(
                    fn ($query) => $query->whereNull('deleted_at'),
                ),
            ],
            'exclude_appointment_id' => ['nullable', 'integer', 'exists:appointments,id'],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:1440'],
            'cart_intervals' => ['nullable', 'array'],
            'cart_intervals.*.start_time' => ['required', 'date_format:H:i'],
            'cart_intervals.*.end_time' => ['required', 'date_format:H:i'],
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
}
