<?php

namespace App\Modules\Personnel\Requests;

use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Rules\IranianNationalId;
use App\Modules\Personnel\Support\NormalizesDigits;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

abstract class PersonnelRequest extends FormRequest
{
    use NormalizesDigits;

    /** The personnel id being updated, or null when creating. */
    abstract protected function personnelId(): ?int;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->mergeNormalizedDigits([
            'type',
            'national_id',
            'birth_date',
            'start_date',
            'end_date',
            'happy_customers',
            'unhappy_customers',
            'referral_count',
            'base_salary',
            'overtime_hours',
            'overtime_rate',
            'full_shifts',
            'commission',
            'bonus',
            'deduction',
        ]);

        $phones = $this->input('phones');
        if (is_array($phones)) {
            $this->merge(['phones' => array_map(fn ($phone) => $this->normalizePhone($phone), $phones)]);
        }

        $guarantor = $this->input('guarantor');
        if (is_array($guarantor)) {
            $normalized = $guarantor;
            foreach (['national_id', 'birth_date'] as $key) {
                if (array_key_exists($key, $normalized)) {
                    $normalized[$key] = $this->toLatinDigits($normalized[$key]);
                }
            }
            if (isset($normalized['phones']) && is_array($normalized['phones'])) {
                $normalized['phones'] = array_map(fn ($phone) => $this->normalizePhone($phone), $normalized['phones']);
            }
            $this->merge(['guarantor' => $normalized]);
        }
    }

    /**
     * @param  mixed  $phone
     * @return mixed
     */
    private function normalizePhone($phone)
    {
        if (! is_array($phone)) {
            return $phone;
        }

        $phone['phone'] = $this->toLatinDigits($phone['phone'] ?? null);

        return $phone;
    }

    protected function typeRequiresGuarantor(): bool
    {
        return PersonnelType::tryFrom((string) $this->input('type'))?->requiresGuarantor() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $id = $this->personnelId();

        return [
            'type' => ['required', Rule::in(PersonnelType::values())],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'national_id' => [
                'required',
                'digits:10',
                new IranianNationalId,
                Rule::unique('personnel', 'national_id')->ignore($id),
            ],
            'address' => ['nullable', 'string', 'max:1000'],
            'birth_date' => ['nullable', 'date_format:Y-m-d'],
            'start_date' => ['nullable', 'date_format:Y-m-d', 'required_with:end_date'],
            'end_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'safte_file_id' => ['nullable', 'integer', 'exists:secure_files,id'],

            'happy_customers' => ['nullable', 'integer', 'min:0', 'max:10000000', 'required_if:type,'.PersonnelType::Operator->value],
            'unhappy_customers' => ['nullable', 'integer', 'min:0', 'max:10000000', 'required_if:type,'.PersonnelType::Operator->value],
            'referral_count' => ['nullable', 'integer', 'min:0', 'max:10000000', 'required_if:type,'.PersonnelType::Doctor->value],

            'base_salary' => ['nullable', 'integer', 'min:0'],
            'overtime_hours' => ['nullable', 'integer', 'min:0', 'max:10000'],
            'overtime_rate' => ['nullable', 'integer', 'min:0'],
            'full_shifts' => ['nullable', 'integer', 'min:0', 'max:10000'],
            'commission' => ['nullable', 'integer', 'min:0'],
            'bonus' => ['nullable', 'integer', 'min:0'],
            'deduction' => ['nullable', 'integer', 'min:0'],

            'phones' => ['required', 'array', 'min:1'],
            'phones.*.phone' => ['required', 'string', 'regex:/^(09\d{9}|0[1-8]\d{8,9})$/'],
            'phones.*.label' => ['nullable', 'string', 'max:100'],
            'phones.*.is_primary' => ['boolean'],

            'guarantor' => ['array', Rule::requiredIf(fn () => $this->typeRequiresGuarantor())],
            'guarantor.first_name' => ['nullable', 'string', 'max:255'],
            'guarantor.last_name' => ['nullable', 'string', 'max:255'],
            'guarantor.national_id' => ['nullable', 'digits:10', new IranianNationalId],
            'guarantor.address' => ['nullable', 'string', 'max:1000'],
            'guarantor.birth_date' => ['nullable', 'date_format:Y-m-d'],
            'guarantor.image_file_id' => ['nullable', 'integer', 'exists:secure_files,id'],
            'guarantor.phones' => ['array'],
            'guarantor.phones.*.phone' => ['required', 'string', 'regex:/^(09\d{9}|0[1-8]\d{8,9})$/'],
            'guarantor.phones.*.label' => ['nullable', 'string', 'max:100'],
            'guarantor.phones.*.is_primary' => ['boolean'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $guarantor = $this->input('guarantor');

            if (! is_array($guarantor) || $guarantor === []) {
                return;
            }

            foreach (['first_name' => 'نام ضامن الزامی است.', 'last_name' => 'نام خانوادگی ضامن الزامی است.', 'national_id' => 'کد ملی ضامن الزامی است.'] as $field => $message) {
                if ($validator->errors()->has("guarantor.{$field}")) {
                    continue;
                }
                if (blank($guarantor[$field] ?? null)) {
                    $validator->errors()->add("guarantor.{$field}", $message);
                }
            }

            if (empty($guarantor['phones'])) {
                $validator->errors()->add('guarantor.phones', 'ثبت حداقل یک شماره تلفن برای ضامن الزامی است.');
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'type.required' => 'انتخاب نوع پرسنل الزامی است.',
            'type.in' => 'نوع پرسنل انتخاب‌شده معتبر نیست.',
            'first_name.required' => 'نام الزامی است.',
            'last_name.required' => 'نام خانوادگی الزامی است.',
            'national_id.required' => 'کد ملی الزامی است.',
            'national_id.digits' => 'کد ملی باید ۱۰ رقم و فقط عدد باشد.',
            'national_id.unique' => 'این کد ملی قبلاً ثبت شده است.',
            'start_date.required_with' => 'با ثبت تاریخ پایان، تاریخ شروع الزامی است.',
            'end_date.after_or_equal' => 'تاریخ پایان باید بعد از تاریخ شروع باشد.',
            'birth_date.date_format' => 'قالب تاریخ تولد نامعتبر است.',
            'happy_customers.required_if' => 'تعداد مشتریان راضی الزامی است.',
            'unhappy_customers.required_if' => 'تعداد مشتریان ناراضی الزامی است.',
            'referral_count.required_if' => 'تعداد مراجعین الزامی است.',
            'happy_customers.integer' => 'تعداد مشتریان راضی باید عدد باشد.',
            'unhappy_customers.integer' => 'تعداد مشتریان ناراضی باید عدد باشد.',
            'referral_count.integer' => 'تعداد مراجعین باید عدد باشد.',
            'base_salary.integer' => 'مبلغ حقوق باید عدد باشد.',
            'overtime_rate.integer' => 'نرخ اضافه‌کار باید عدد باشد.',
            'phones.required' => 'ثبت حداقل یک شماره تلفن الزامی است.',
            'phones.*.phone.required' => 'شماره تلفن الزامی است.',
            'phones.*.phone.regex' => 'شماره تلفن معتبر نیست.',
            'guarantor.required' => 'برای این نوع پرسنل ثبت اطلاعات ضامن الزامی است.',
            'guarantor.national_id.digits' => 'کد ملی ضامن باید ۱۰ رقم باشد.',
            'guarantor.phones.*.phone.regex' => 'شماره تلفن ضامن معتبر نیست.',
        ];
    }
}
