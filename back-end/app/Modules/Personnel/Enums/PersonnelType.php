<?php

namespace App\Modules\Personnel\Enums;

/**
 * Personnel type. Drives which fields are shown/required, whether a guarantor
 * is needed, and the default ordering in the personnel list.
 */
enum PersonnelType: string
{
    case Secretary = 'secretary';
    case Operator = 'operator';
    case Doctor = 'doctor';
    case Facial = 'facial';
    case Slimming = 'slimming';

    /** Persian label used in the UI and notifications. */
    public function label(): string
    {
        return match ($this) {
            self::Secretary => 'منشی',
            self::Operator => 'اوپراتور',
            self::Doctor => 'دکتر',
            self::Facial => 'کارشناس فیشیال',
            self::Slimming => 'کارشناس لاغری',
        };
    }

    /** Whether this type has a guarantor section. Doctors do not. */
    public function requiresGuarantor(): bool
    {
        return $this !== self::Doctor;
    }

    /** Whether the satisfied/dissatisfied customer counters apply. */
    public function hasCustomerCounts(): bool
    {
        return $this === self::Operator;
    }

    /** Whether the "number of referrals" counter applies (doctors). */
    public function hasReferralCount(): bool
    {
        return $this === self::Doctor;
    }

    /** Sort rank for the default personnel ordering. */
    public function rank(): int
    {
        return match ($this) {
            self::Secretary => 0,
            self::Operator => 1,
            self::Doctor => 2,
            self::Facial => 3,
            self::Slimming => 4,
        };
    }

    /** All values, for validation and iteration. */
    public static function values(): array
    {
        return array_map(static fn (self $type): string => $type->value, self::cases());
    }
}
