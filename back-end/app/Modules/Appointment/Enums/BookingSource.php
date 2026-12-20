<?php

namespace App\Modules\Appointment\Enums;

enum BookingSource: string
{
    case Customer = 'customer';
    case Admin = 'admin';

    public function label(): string
    {
        return match ($this) {
            self::Customer => 'رزرو مشتری',
            self::Admin => 'ثبت توسط مدیر',
        };
    }

    /** @return array<int, string> */
    public static function values(): array
    {
        return array_map(static fn (self $source): string => $source->value, self::cases());
    }
}
