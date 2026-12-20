<?php

namespace App\Modules\Appointment\Domain;

use App\Modules\Personnel\Enums\PersonnelType;

/**
 * Maps each service line to the personnel type that can perform it. Shared
 * types (Doctor for filler + whitening) share the same clinic capacity pool.
 */
final class ServiceLinePersonnelType
{
    /** @var array<string, PersonnelType> */
    private const MAP = [
        'laser-hair-removal' => PersonnelType::Operator,
        'facial' => PersonnelType::Facial,
        'body-contouring' => PersonnelType::Slimming,
        'filler-rejuvenation' => PersonnelType::Doctor,
        'whitening' => PersonnelType::Doctor,
    ];

    public static function forSlug(?string $slug): ?PersonnelType
    {
        if ($slug === null) {
            return null;
        }

        return self::MAP[$slug] ?? null;
    }

    /**
     * @return array<int, string>
     */
    public static function slugsFor(PersonnelType $type): array
    {
        $slugs = [];
        foreach (self::MAP as $slug => $mappedType) {
            if ($mappedType === $type) {
                $slugs[] = $slug;
            }
        }

        return $slugs;
    }
}
