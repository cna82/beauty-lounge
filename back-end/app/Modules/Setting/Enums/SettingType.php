<?php

namespace App\Modules\Setting\Enums;

enum SettingType: string
{
    case StringType = 'STRING';
    case Number = 'NUMBER';
    case Boolean = 'BOOLEAN';
    case Json = 'JSON';

    /** @return array<int, string> */
    public static function values(): array
    {
        return array_map(static fn (self $type): string => $type->value, self::cases());
    }
}
