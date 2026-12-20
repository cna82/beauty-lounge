<?php

namespace App\Modules\Appointment\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RescheduleAppointmentRequest extends FormRequest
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
            'appointment_date' => ['required', 'date_format:Y-m-d'],
            'start_time' => ['required', 'date_format:H:i'],
            'operator_id' => [
                'nullable',
                'integer',
                Rule::exists('personnel', 'id')->where(
                    fn ($query) => $query->whereNull('deleted_at'),
                ),
            ],
            'reason' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
