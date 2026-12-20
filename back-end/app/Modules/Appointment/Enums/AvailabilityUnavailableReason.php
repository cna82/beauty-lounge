<?php

namespace App\Modules\Appointment\Enums;

enum AvailabilityUnavailableReason: string
{
    case PastDate = 'past_date';
    case BookingWindowExceeded = 'booking_window_exceeded';
    case ClosedDay = 'closed_day';
    case NoWorkingHours = 'no_working_hours';
    case Blocked = 'blocked';
    case NoActivePersonnel = 'no_active_personnel';
    case SlotUnavailable = 'slot_unavailable';

    public function message(): string
    {
        return match ($this) {
            self::PastDate => 'تاریخ انتخاب‌شده در گذشته است.',
            self::BookingWindowExceeded => 'تاریخ انتخاب‌شده خارج از بازه مجاز رزرو است.',
            self::ClosedDay => 'کلینیک در این روز تعطیل است.',
            self::NoWorkingHours => 'برای این روز ساعت کاری تعریف نشده است.',
            self::Blocked => 'این بازه زمانی مسدود شده است.',
            self::NoActivePersonnel => 'برای این لاین پرسنل فعالی وجود ندارد.',
            self::SlotUnavailable => 'این ساعت در دسترس نیست.',
        };
    }
}
