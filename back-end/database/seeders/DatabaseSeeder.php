<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            ServiceLineSeeder::class,
        ]);

        // Local-only convenience accounts so the panels can be tested before
        // real staff accounts exist. Never created in production.
        if (app()->environment('local')) {
            $this->call(PersonnelSeeder::class);

            $admin = User::query()->firstOrCreate(
                ['phone' => '09120000000'],
                ['name' => 'مدیر سیستم', 'phone_verified_at' => now()],
            );
            $admin->assignRole('admin');

            $expert = User::query()->firstOrCreate(
                ['phone' => '09121111111'],
                ['name' => 'کارشناس نمونه', 'phone_verified_at' => now()],
            );
            $expert->assignRole('expert');
        }
    }
}
