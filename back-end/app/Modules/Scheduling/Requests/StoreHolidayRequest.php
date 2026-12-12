<?php

namespace App\Modules\Scheduling\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreHolidayRequest extends FormRequest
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
            'expert_id' => ['nullable', 'integer', 'exists:users,id'],
            'date' => ['required', 'date_format:Y-m-d'],
            'kind' => ['nullable', 'in:holiday,blocked'],
            'is_full_day' => ['boolean'],
            'start_time' => ['nullable', 'required_if:kind,blocked', 'date_format:H:i'],
            'end_time' => ['nullable', 'required_if:kind,blocked', 'date_format:H:i'],
            'title' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'date.required' => 'تاریخ الزامی است.',
            'date.date_format' => 'قالب تاریخ باید Y-m-d باشد.',
            'start_time.required_if' => 'ساعت شروع الزامی است.',
            'end_time.required_if' => 'ساعت پایان الزامی است.',
        ];
    }
}
