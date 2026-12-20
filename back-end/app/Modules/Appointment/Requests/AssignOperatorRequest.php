<?php

namespace App\Modules\Appointment\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssignOperatorRequest extends FormRequest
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
            'operator_id' => [
                'nullable',
                'integer',
                Rule::exists('personnel', 'id')->where(
                    fn ($query) => $query->whereNull('deleted_at'),
                ),
            ],
        ];
    }
}
