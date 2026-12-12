<?php

namespace App\Modules\Scheduling\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateWorkingHoursRequest extends FormRequest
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
            'days' => ['present', 'array'],
            'days.*.weekday' => ['required', 'integer', 'between:0,6'],
            'days.*.is_active' => ['boolean'],
            'days.*.shifts' => ['array'],
            'days.*.shifts.*.start_time' => ['required', 'date_format:H:i'],
            'days.*.shifts.*.end_time' => ['required', 'date_format:H:i'],
            'days.*.shifts.*.shift_type' => ['nullable', 'in:full_time,part_time'],
            'days.*.shifts.*.breaks' => ['array'],
            'days.*.shifts.*.breaks.*.start_time' => ['required', 'date_format:H:i'],
            'days.*.shifts.*.breaks.*.end_time' => ['required', 'date_format:H:i'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'days.*.weekday.between' => 'روز هفته معتبر نیست.',
            'days.*.shifts.*.start_time.date_format' => 'ساعت شروع باید به شکل HH:MM باشد.',
            'days.*.shifts.*.end_time.date_format' => 'ساعت پایان باید به شکل HH:MM باشد.',
        ];
    }
}
