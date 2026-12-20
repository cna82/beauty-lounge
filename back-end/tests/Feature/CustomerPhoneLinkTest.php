<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Customer\Models\Customer;
use App\Modules\Customer\Services\CustomerService;
use App\Modules\Identity\Models\OtpCode;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class CustomerPhoneLinkTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-12-20 12:00:00', 'Asia/Tehran'));
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Role::findOrCreate('customer', 'web');
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function customerWithPhone(int $fileNumber, string $phone): Customer
    {
        $customer = Customer::query()->create([
            'file_number' => $fileNumber,
            'first_name' => 'Linked',
            'last_name' => 'Customer',
        ]);
        $customer->phones()->create(['phone' => $phone, 'is_primary' => true]);

        return $customer;
    }

    public function test_otp_verification_links_a_user_to_an_existing_customer_by_normalized_phone(): void
    {
        $customer = $this->customerWithPhone(5001, '09121234567');

        OtpCode::query()->create([
            'phone' => '09121234567',
            'code_hash' => Hash::make('123456'),
            'expires_at' => now()->addMinutes(2),
        ]);

        $response = $this->withHeaders(['Referer' => 'http://localhost:3000'])
            ->postJson('/api/v1/auth/verify-otp', [
                'phone' => '09121234567',
                'code' => '123456',
            ])->assertSuccessful();

        $response->assertJsonPath('customer_id', $customer->id);

        $user = User::query()->where('phone', '09121234567')->firstOrFail();
        $this->assertSame($customer->id, $user->customer_id);
        $this->assertTrue($user->hasRole('customer'));
    }

    public function test_auth_me_links_existing_user_by_phone_idempotently(): void
    {
        $customer = $this->customerWithPhone(5002, '09127654321');
        $user = User::factory()->create(['phone' => '09127654321']);
        $user->assignRole('customer');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('customer_id', $customer->id);

        $this->assertSame($customer->id, $user->fresh()->customer_id);

        // Calling /me again keeps the same link.
        $this->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('customer_id', $customer->id);
    }

    public function test_auth_me_returns_null_customer_when_phone_is_unknown(): void
    {
        $user = User::factory()->create(['phone' => '09120009999']);
        $user->assignRole('customer');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('customer_id', null);
    }

    public function test_linked_user_resolves_to_existing_customer_before_creating_one(): void
    {
        $customer = $this->customerWithPhone(5003, '09123334455');
        $user = User::factory()->create([
            'name' => 'Another Name',
            'phone' => '09123334455',
        ]);
        $user->assignRole('customer');

        $service = app(CustomerService::class);

        $resolved = $service->resolveForUser($user, [
            'first_name' => 'Ignored',
            'last_name' => 'Name',
        ]);

        $this->assertSame($customer->id, $resolved->id);
        $this->assertSame(1, Customer::query()->count());
    }
}
