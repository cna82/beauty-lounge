<?php

namespace Database\Seeders;

use App\Modules\Service\Models\ServiceLine;
use Illuminate\Database\Seeder;

class ServiceLineSeeder extends Seeder
{
    /**
     * The clinic runs five service lines. Customers may be shared between them
     * (their only unique identifier is the file number), so every line stays
     * available for assignment.
     */
    private const LINES = [
        ['name' => 'فیلر و جوانسازی', 'slug' => 'filler-rejuvenation', 'sort_order' => 1],
        ['name' => 'لیزر موهای زائد', 'slug' => 'laser-hair-removal', 'sort_order' => 2],
        ['name' => 'تناسب اندام', 'slug' => 'body-contouring', 'sort_order' => 3],
        ['name' => 'وایتنینگ', 'slug' => 'whitening', 'sort_order' => 4],
        ['name' => 'فیشیال', 'slug' => 'facial', 'sort_order' => 5],
    ];

    /** Lines that were replaced by the five above. Kept for old records only. */
    private const LEGACY_LINES = [
        ['name' => 'لاین لیزر', 'slug' => 'laser', 'sort_order' => 90],
        ['name' => 'لاین دکتر', 'slug' => 'doctor', 'sort_order' => 91],
        ['name' => 'لاین لاغری', 'slug' => 'slimming', 'sort_order' => 92],
    ];

    public function run(): void
    {
        foreach (self::LINES as $line) {
            ServiceLine::query()->updateOrCreate(
                ['slug' => $line['slug']],
                [...$line, 'is_active' => true],
            );
        }

        // Never deleted: historical services and visits point at them.
        foreach (self::LEGACY_LINES as $line) {
            ServiceLine::query()->updateOrCreate(
                ['slug' => $line['slug']],
                [...$line, 'is_active' => false],
            );
        }
    }
}
