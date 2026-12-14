<?php

namespace Tests\Concerns;

use App\Models\User;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

trait InteractsWithAdmin
{
    protected function createAdmin(array $attributes = []): User
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Role::findOrCreate('admin', 'web');

        $admin = User::factory()->create($attributes);
        $admin->assignRole('admin');

        return $admin;
    }

    protected function actingAsAdmin(array $attributes = []): User
    {
        $admin = $this->createAdmin($attributes);
        $this->actingAs($admin, 'sanctum');

        return $admin;
    }

    /** Deterministically build an algorithm-valid Iranian national ID. */
    protected function validNationalId(int $seed): string
    {
        $base = str_pad((string) $seed, 9, '0', STR_PAD_LEFT);
        $sum = 0;
        foreach (str_split($base) as $index => $digit) {
            $sum += ((int) $digit) * (10 - $index);
        }
        $remainder = $sum % 11;
        $check = $remainder < 2 ? $remainder : 11 - $remainder;

        return $base.$check;
    }
}
