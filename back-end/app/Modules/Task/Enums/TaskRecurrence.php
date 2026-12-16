<?php

namespace App\Modules\Task\Enums;

/**
 * How often a task repeats. Recurring tasks act as templates: the daily
 * generator command spawns a dated occurrence for every due period.
 */
enum TaskRecurrence: string
{
    case None = 'none';
    case Daily = 'daily';
    case Weekly = 'weekly';
    case Monthly = 'monthly';

    public function label(): string
    {
        return match ($this) {
            self::None => 'بدون تکرار',
            self::Daily => 'روزانه',
            self::Weekly => 'هفتگی',
            self::Monthly => 'ماهانه',
        };
    }

    public function repeats(): bool
    {
        return $this !== self::None;
    }

    /** @return array<int, string> */
    public static function values(): array
    {
        return array_map(static fn (self $recurrence): string => $recurrence->value, self::cases());
    }
}
