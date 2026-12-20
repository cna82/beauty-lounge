<?php

namespace App\Modules\Appointment\Domain;

use InvalidArgumentException;

/**
 * Small pure helper for HH:MM time arithmetic used by the availability engine
 * and appointment lifecycle. Keeps all comparisons on minute offsets.
 */
final class TimeOfDay
{
    /** Normalize "H:i", "H:i:s" or "HH:MM" to "HH:MM"; returns null when invalid. */
    public static function normalize(?string $time): ?string
    {
        if ($time === null) {
            return null;
        }

        $trimmed = trim($time);
        if ($trimmed === '') {
            return null;
        }

        if (! preg_match('/^(\d{1,2}):(\d{2})(?::\d{2})?$/', $trimmed, $matches)) {
            return null;
        }

        $hour = (int) $matches[1];
        $minute = (int) $matches[2];

        if ($hour > 23 || $minute > 59) {
            return null;
        }

        return sprintf('%02d:%02d', $hour, $minute);
    }

    public static function normalizeOrFail(string $time): string
    {
        $normalized = self::normalize($time);
        if ($normalized === null) {
            throw new InvalidArgumentException("Invalid time value: {$time}");
        }

        return $normalized;
    }

    public static function toMinutes(string $time): int
    {
        $normalized = self::normalizeOrFail($time);
        [$hour, $minute] = array_map('intval', explode(':', $normalized));

        return ($hour * 60) + $minute;
    }

    public static function fromMinutes(int $minutes): string
    {
        $hour = intdiv($minutes, 60);
        $minute = $minutes % 60;

        return sprintf('%02d:%02d', $hour, $minute);
    }

    public static function addMinutes(string $time, int $minutes): string
    {
        return self::fromMinutes(self::toMinutes($time) + $minutes);
    }

    /** Half-open interval overlap: [aStart, aEnd) intersects [bStart, bEnd). */
    public static function overlaps(int $aStart, int $aEnd, int $bStart, int $bEnd): bool
    {
        return $aStart < $bEnd && $bStart < $aEnd;
    }
}
