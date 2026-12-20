<?php

namespace App\Modules\Appointment\Requests;

use App\Modules\Appointment\Support\ValidatesServiceLineSelection;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PublicAvailabilityRequest extends FormRequest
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
            'service_ids' => ['required', 'array', 'min:1'],
            'service_ids.*' => [
                'integer',
                Rule::exists('services', 'id')->where(
                    fn ($query) => $query->where('is_active', true),
                ),
            ],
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
