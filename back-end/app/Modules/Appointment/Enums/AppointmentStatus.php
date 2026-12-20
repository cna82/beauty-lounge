<?php

namespace App\Modules\Appointment\Enums;

enum AppointmentStatus: string
{
    case Booked = 'booked';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
    case NoShow = 'no_show';

    public function label(): string
    {
        return match ($this) {
            self::Booked => 'رزرو شده',
            self::Completed => 'تکمیل شده',
            self::Cancelled => 'لغو شده',
            self::NoShow => 'عدم حضور',
        };
    }

    public function isBooked(): bool
    {
        return $this === self::Booked;
    }

    public function isTerminal(): bool
    {
        return $this !== self::Booked;
    }

    /** @return array<int, string> */
    public static function values(): array
    {
        return array_map(static fn (self $status): string => $status->value, self::cases());
    }
}
