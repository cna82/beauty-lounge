<?php

namespace App\Modules\Service\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceLineRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9-]+$/', 'unique:service_lines,slug'],
            'description' => ['nullable', 'string', 'max:2000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'is_active' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'نام لاین الزامی است.',
            'slug.regex' => 'نامک فقط می‌تواند شامل حروف لاتین، عدد و خط تیره باشد.',
            'slug.unique' => 'این نامک قبلاً استفاده شده است.',
        ];
    }
}
