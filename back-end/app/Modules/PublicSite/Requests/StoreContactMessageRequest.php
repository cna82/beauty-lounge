<?php

namespace App\Modules\PublicSite\Requests;

use App\Modules\PublicSite\Support\Digits;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContactMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => Digits::normalizePhone($this->input('phone')),
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'phone' => ['required', 'string', 'regex:/^(09\d{9}|0[1-8]\d{8,9})$/'],
            'subject' => [
                'required',
                'string',
                Rule::in((array) config('beautylounge.public_forms.contact_subjects', [])),
            ],
            'message' => ['required', 'string', 'min:10', 'max:1200'],
            'consent' => ['accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'نام و نام خانوادگی را وارد کنید.',
            'name.min' => 'نام و نام خانوادگی را کامل وارد کنید.',
            'name.max' => 'نام وارد‌شده بیش از حد طولانی است.',
            'phone.required' => 'شمارهٔ تماس را وارد کنید.',
            'phone.regex' => 'شمارهٔ تماس معتبر نیست؛ نمونه: ۰۹۱۲۱۲۳۴۵۶۷',
            'subject.required' => 'موضوع پیام را انتخاب کنید.',
            'subject.in' => 'موضوع انتخاب‌شده معتبر نیست.',
            'message.required' => 'متن پیام را وارد کنید.',
            'message.min' => 'پیام را کمی کامل‌تر بنویسید (حداقل ۱۰ حرف).',
            'message.max' => 'پیام بیش از حد طولانی است (حداکثر ۱۲۰۰ حرف).',
            'consent.accepted' => 'برای ارسال، تأیید حریم خصوصی لازم است.',
        ];
    }
}
