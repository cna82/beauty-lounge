<?php

namespace App\Modules\Task\Enums;

enum TaskPriority: string
{
    case Low = 'low';
    case Normal = 'normal';
    case High = 'high';

    public function label(): string
    {
        return match ($this) {
            self::Low => 'کم',
            self::Normal => 'عادی',
            self::High => 'فوری',
        };
    }

    public function rank(): int
    {
        return match ($this) {
            self::High => 2,
            self::Normal => 1,
            self::Low => 0,
        };
    }

    /** @return array<int, string> */
    public static function values(): array
    {
        return array_map(static fn (self $priority): string => $priority->value, self::cases());
    }
}
