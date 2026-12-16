<?php

namespace App\Modules\Visit\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreVisitRequest extends FormRequest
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
            'customer_id' => ['required', 'integer', 'exists:customers,id'],
            'service_id' => ['required', 'integer', 'exists:services,id'],
            'expert_id' => ['nullable', 'integer', 'exists:users,id'],
            'price' => ['nullable', 'integer', 'min:0'],
            'material_cost' => ['nullable', 'integer', 'min:0'],
            'performed_at' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'customer_id.required' => 'انتخاب مشتری الزامی است.',
            'service_id.required' => 'انتخاب خدمت الزامی است.',
            'performed_at.required' => 'تاریخ و ساعت انجام الزامی است.',
            'price.min' => 'قیمت نمی‌تواند منفی باشد.',
            'material_cost.min' => 'هزینهٔ مصرفی نمی‌تواند منفی باشد.',
        ];
    }
}
