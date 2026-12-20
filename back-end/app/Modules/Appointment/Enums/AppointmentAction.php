<?php

namespace App\Modules\Appointment\Enums;

enum AppointmentAction: string
{
    case Created = 'created';
    case Rescheduled = 'rescheduled';
    case Cancelled = 'cancelled';
    case Completed = 'completed';
    case NoShow = 'no_show';

    public function label(): string
    {
        return match ($this) {
            self::Created => 'ایجاد نوبت',
            self::Rescheduled => 'تغییر وقت',
            self::Cancelled => 'لغو نوبت',
            self::Completed => 'تکمیل نوبت',
            self::NoShow => 'ثبت عدم حضور',
        };
    }

    /** @return array<int, string> */
    public static function values(): array
    {
        return array_map(static fn (self $action): string => $action->value, self::cases());
    }
}
