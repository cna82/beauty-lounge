<?php

namespace App\Modules\PublicSite\Support;

/**
 * Persian/Arabic digit normalization for public form input.
 *
 * Visitors often type phone numbers and dates on Persian keyboards, so every
 * numeric field is normalized before validation and persistence.
 */
class Digits
{
    /**
     * @var array<string, string>
     */
    private const MAP = [
        '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
        '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
        '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
        '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
    ];

    /** Convert Persian/Arabic digits in a string to Latin digits. */
    public static function toLatin(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        return strtr($value, self::MAP);
    }

    /** Normalize a phone number: Latin digits, no spaces or separators. */
    public static function normalizePhone(?string $value): ?string
    {
        $latin = self::toLatin($value);

        if ($latin === null) {
            return null;
        }

        return (string) preg_replace('/[\s\-()]/u', '', $latin);
    }
}
