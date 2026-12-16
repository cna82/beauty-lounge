<?php

namespace App\Modules\Task\Enums;

/**
 * Lifecycle of a task. Both the manager and the assigned expert may move it
 * forward; `cancelled` is reserved for the manager.
 */
enum TaskStatus: string
{
    case Pending = 'pending';
    case InProgress = 'in_progress';
    case Done = 'done';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'در انتظار',
            self::InProgress => 'در حال انجام',
            self::Done => 'انجام‌شده',
            self::Cancelled => 'لغو‌شده',
        };
    }

    /** Whether the task is still actionable. */
    public function isOpen(): bool
    {
        return $this === self::Pending || $this === self::InProgress;
    }

    /** @return array<int, string> */
    public static function values(): array
    {
        return array_map(static fn (self $status): string => $status->value, self::cases());
    }
}
