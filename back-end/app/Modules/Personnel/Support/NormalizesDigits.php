<?php

namespace App\Modules\Personnel\Support;

/**
 * Converts Persian (۰-۹) and Arabic (٠-٩) digits to Latin before validation,
 * so users can type numbers in either script. Empty strings become null.
 */
trait NormalizesDigits
{
    /** @var array<string, string> */
    private const DIGIT_MAP = [
        '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
        '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
        '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
        '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
        '٬' => '', '،' => '', ',' => '',
    ];

    protected function toLatinDigits(mixed $value): mixed
    {
        if ($value === null) {
            return null;
        }

        if (is_int($value) || is_float($value)) {
            return (string) $value;
        }

        if (! is_string($value)) {
            return $value;
        }

        $converted = strtr($value, self::DIGIT_MAP);
        $trimmed = trim($converted);

        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * Normalize the named scalar fields present in the request.
     *
     * @param  array<int, string>  $fields
     */
    protected function mergeNormalizedDigits(array $fields): void
    {
        $normalized = [];

        foreach ($fields as $field) {
            if ($this->has($field)) {
                $normalized[$field] = $this->toLatinDigits($this->input($field));
            }
        }

        if ($normalized !== []) {
            $this->merge($normalized);
        }
    }
}
