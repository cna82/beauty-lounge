<?php

namespace App\Modules\Visit\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVisitRequest extends FormRequest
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
            'customer_id' => ['sometimes', 'required', 'integer', 'exists:customers,id'],
            'service_id' => ['sometimes', 'required', 'integer', 'exists:services,id'],
            'expert_id' => ['nullable', 'integer', 'exists:users,id'],
            'price' => ['sometimes', 'required', 'integer', 'min:0'],
            'material_cost' => ['nullable', 'integer', 'min:0'],
            'performed_at' => ['sometimes', 'required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
