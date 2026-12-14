<?php

namespace App\Modules\Personnel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Validates an Iranian national ID (کد ملی) with the official check-digit
 * algorithm. Assumes digits have already been normalized to Latin.
 */
class IranianNationalId implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) && ! is_numeric($value)) {
            $fail('کد ملی باید ۱۰ رقم و فقط عدد باشد.');

            return;
        }

        $code = (string) $value;

        if (! preg_match('/^\d{10}$/', $code)) {
            $fail('کد ملی باید ۱۰ رقم و فقط عدد باشد.');

            return;
        }

        // A known-invalid pattern: every digit identical.
        if (preg_match('/^(\d)\1{9}$/', $code) === 1) {
            $fail('کد ملی وارد‌شده معتبر نیست.');

            return;
        }

        $check = (int) $code[9];
        $sum = 0;
        for ($i = 0; $i < 9; $i++) {
            $sum += ((int) $code[$i]) * (10 - $i);
        }

        $remainder = $sum % 11;
        $valid = $remainder < 2 ? $check === $remainder : $check === 11 - $remainder;

        if (! $valid) {
            $fail('کد ملی وارد‌شده معتبر نیست.');
        }
    }
}
