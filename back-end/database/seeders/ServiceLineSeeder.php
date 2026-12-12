<?php

namespace Database\Seeders;

use App\Modules\Service\Models\ServiceLine;
use Illuminate\Database\Seeder;

class ServiceLineSeeder extends Seeder
{
    public function run(): void
    {
        $lines = [
            ['name' => 'لاین لیزر', 'slug' => 'laser', 'sort_order' => 1],
            ['name' => 'لاین دکتر', 'slug' => 'doctor', 'sort_order' => 2],
            ['name' => 'لاین لاغری', 'slug' => 'slimming', 'sort_order' => 3],
        ];

        foreach ($lines as $line) {
            ServiceLine::query()->firstOrCreate(['slug' => $line['slug']], $line);
        }
    }
}
