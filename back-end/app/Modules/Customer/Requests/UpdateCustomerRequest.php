<?php

namespace App\Modules\Customer\Requests;

use App\Modules\Customer\Models\Customer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCustomerRequest extends FormRequest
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
        $customer = $this->route('customer');
        $customerId = $customer instanceof Customer ? $customer->id : null;

        return [
            'first_name' => ['sometimes', 'required', 'string', 'max:255'],
            'last_name' => ['sometimes', 'required', 'string', 'max:255'],
            'national_id' => [
                'nullable',
                'digits:10',
                Rule::unique('customers', 'national_id')->ignore($customerId),
            ],
            'father_name' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'birth_date' => ['nullable', 'date_format:Y-m-d'],
            'service_line_ids' => ['sometimes', 'required', 'array', 'min:1'],
            'service_line_ids.*' => ['integer', 'exists:service_lines,id'],
            'referrer' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'file_number' => [
                'sometimes',
                'required',
                'integer',
                'min:1',
                Rule::unique('customers', 'file_number')->ignore($customerId),
            ],
            'phones' => ['array'],
            'phones.*.phone' => ['required', 'string', 'regex:/^(09\d{9}|0[1-8]\d{8,9})$/'],
            'phones.*.label' => ['nullable', 'string', 'max:100'],
            'phones.*.is_primary' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'national_id.digits' => 'کد ملی باید ۱۰ رقم باشد.',
            'national_id.unique' => 'این کد ملی قبلاً ثبت شده است.',
            'service_line_ids.min' => 'انتخاب حداقل یک لاین برای مشتری الزامی است.',
            'file_number.unique' => 'این شمارهٔ پرونده قبلاً برای مشتری دیگری ثبت شده است.',
            'phones.*.phone.regex' => 'شماره تلفن معتبر نیست.',
        ];
    }
}
