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
            'is_full_day' => ['boolean'],
            'start_time' => ['nullable', 'required_if:is_full_day,false', 'date_format:H:i'],
            'end_time' => ['nullable', 'required_if:is_full_day,false', 'date_format:H:i'],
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
            'start_time.required_if' => 'برای تعطیلی ساعتی، ساعت شروع الزامی است.',
            'end_time.required_if' => 'برای تعطیلی ساعتی، ساعت پایان الزامی است.',
        ];
    }
}
