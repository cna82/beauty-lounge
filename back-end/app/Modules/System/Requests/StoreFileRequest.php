<?php

namespace App\Modules\System\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreFileRequest extends FormRequest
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
            'file' => [
                'required',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'mimetypes:image/jpeg,image/png,image/webp',
                'max:'.config('beautylounge.files.max_size_kb', 5120),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.required' => 'انتخاب تصویر الزامی است.',
            'file.image' => 'فایل انتخابی باید تصویر باشد.',
            'file.mimes' => 'فقط تصویر JPG، PNG یا WebP مجاز است.',
            'file.mimetypes' => 'نوع واقعی فایل مجاز نیست.',
            'file.max' => 'حجم تصویر نباید بیشتر از ۵ مگابایت باشد.',
        ];
    }
}
