<?php

namespace App\Modules\Service\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceRequest extends FormRequest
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
            'service_line_id' => ['required', 'integer', 'exists:service_lines,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', 'unique:services,slug'],
            'description' => ['nullable', 'string', 'max:2000'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:1440'],
            'price' => ['required', 'integer', 'min:0'],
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
            'service_line_id.required' => 'انتخاب لاین الزامی است.',
            'service_line_id.exists' => 'لاین انتخاب‌شده معتبر نیست.',
            'name.required' => 'نام سرویس الزامی است.',
            'duration_minutes.required' => 'مدت سرویس (دقیقه) الزامی است.',
            'duration_minutes.min' => 'مدت سرویس باید حداقل ۵ دقیقه باشد.',
            'price.required' => 'قیمت سرویس الزامی است.',
            'price.min' => 'قیمت نمی‌تواند منفی باشد.',
        ];
    }
}
