<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class UserSortTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_users_can_be_sorted_by_name_and_phone(): void
    {
        $this->actingAsAdmin();

        User::factory()->create(['name' => 'زهرا', 'phone' => '09120000011']);
        User::factory()->create(['name' => 'احمد', 'phone' => '09120000022']);

        $namesAsc = collect(
            $this->getJson('/api/v1/admin/users?sort_by=name&sort_dir=asc')->assertOk()->json('data'),
        )->pluck('name')->all();
        $this->assertLessThan(array_search('زهرا', $namesAsc, true), array_search('احمد', $namesAsc, true));

        $phonesDesc = collect(
            $this->getJson('/api/v1/admin/users?sort_by=phone&sort_dir=desc')->assertOk()->json('data'),
        )->pluck('phone')->all();
        $this->assertLessThan(array_search('09120000011', $phonesDesc, true), array_search('09120000022', $phonesDesc, true));

        $this->getJson('/api/v1/admin/users?sort_by=password')
            ->assertOk();
    }
}
