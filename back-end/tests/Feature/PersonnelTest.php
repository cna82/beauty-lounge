<?php

namespace Tests\Feature;

use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class PersonnelTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'type' => PersonnelType::Secretary->value,
            'first_name' => 'زهرا',
            'last_name' => 'احمدی',
            'national_id' => $this->validNationalId(123456789),
            'phones' => [['phone' => '09121112233', 'is_primary' => true]],
            'base_salary' => '5000000',
            'overtime_hours' => '2',
            'overtime_rate' => '100000',
            'full_shifts' => '1',
            'guarantor' => [
                'first_name' => 'علی',
                'last_name' => 'رضایی',
                'national_id' => $this->validNationalId(223456789),
                'phones' => [['phone' => '09354445566']],
            ],
        ], $overrides);
    }

    public function test_guest_cannot_access_personnel(): void
    {
        $this->getJson('/api/v1/admin/personnel')->assertUnauthorized();
    }

    public function test_admin_creates_secretary_with_guarantor_and_computed_salary(): void
    {
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/personnel', $this->payload());

        $response->assertCreated()
            ->assertJsonPath('type', 'secretary')
            ->assertJsonPath('type_label', 'منشی')
            ->assertJsonPath('guarantor.full_name', 'علی رضایی')
            // 5,000,000 + (2 × 100,000) + (1 × 8 × 100,000) = 6,000,000
            ->assertJsonPath('salary.total_salary', 6_000_000)
            ->assertJsonPath('salary.overtime_pay', 200_000)
            ->assertJsonPath('salary.full_shift_pay', 800_000)
            ->assertJsonPath('customers_total', null);

        $this->assertDatabaseHas('personnel', ['national_id' => $this->validNationalId(123456789)]);
        $this->assertDatabaseHas('guarantors', ['national_id' => $this->validNationalId(223456789)]);
    }

    public function test_operator_requires_satisfied_and_dissatisfied_counts(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/personnel', $this->payload(['type' => 'operator']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['happy_customers', 'unhappy_customers']);

        $this->postJson('/api/v1/admin/personnel', $this->payload([
            'type' => 'operator',
            'national_id' => $this->validNationalId(323456789),
            'happy_customers' => '12',
            'unhappy_customers' => '3',
        ]))
            ->assertCreated()
            ->assertJsonPath('customers_total', 15);
    }

    public function test_doctor_has_no_guarantor_and_uses_referral_count(): void
    {
        $this->actingAsAdmin();

        $payload = $this->payload([
            'type' => 'doctor',
            'national_id' => $this->validNationalId(423456789),
            'referral_count' => '40',
            'guarantor' => [],
        ]);

        $this->postJson('/api/v1/admin/personnel', $payload)
            ->assertCreated()
            ->assertJsonPath('guarantor', null)
            ->assertJsonPath('referral_count', 40);

        $this->assertDatabaseMissing('guarantors', ['personnel_id' => 1]);
    }

    public function test_secretary_without_guarantor_is_rejected(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/personnel', $this->payload(['guarantor' => []]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['guarantor']);
    }

    public function test_national_id_check_digit_is_validated(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/personnel', $this->payload(['national_id' => '1234567890']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['national_id']);
    }

    public function test_national_id_must_be_unique(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/personnel', $this->payload())->assertCreated();

        $this->postJson('/api/v1/admin/personnel', $this->payload([
            'first_name' => 'دیگر',
        ]))->assertStatus(422)->assertJsonValidationErrors(['national_id']);
    }

    public function test_persian_digits_are_normalized_before_validation(): void
    {
        $this->actingAsAdmin();

        $latin = $this->validNationalId(523456789);
        $persian = strtr($latin, ['0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹']);

        $this->postJson('/api/v1/admin/personnel', $this->payload([
            'national_id' => $persian,
            'phones' => [['phone' => '۰۹۱۲۱۱۱۲۲۳۳']],
        ]))->assertCreated();

        $this->assertDatabaseHas('personnel', ['national_id' => $latin]);
        $this->assertDatabaseHas('personnel_phones', ['phone' => '09121112233']);
    }

    public function test_list_is_ordered_by_personnel_type(): void
    {
        $this->actingAsAdmin();

        Personnel::factory()->ofType(PersonnelType::Slimming)->create();
        Personnel::factory()->ofType(PersonnelType::Doctor)->create(['referral_count' => 1]);
        Personnel::factory()->ofType(PersonnelType::Secretary)->create();

        $response = $this->getJson('/api/v1/admin/personnel')->assertOk();

        $this->assertSame('secretary', $response->json('data.0.type'));
        $this->assertSame('doctor', $response->json('data.1.type'));
        $this->assertSame('slimming', $response->json('data.2.type'));
    }

    public function test_update_recomputes_total_and_ignores_client_value(): void
    {
        $this->actingAsAdmin();

        $id = $this->postJson('/api/v1/admin/personnel', $this->payload())->json('id');

        $this->patchJson("/api/v1/admin/personnel/{$id}", $this->payload([
            'base_salary' => '1000000',
            'overtime_hours' => '0',
            'full_shifts' => '0',
            'total_salary' => 999_999_999,
        ]))
            ->assertOk()
            ->assertJsonPath('salary.total_salary', 1_000_000);
    }

    public function test_personnel_is_soft_deleted(): void
    {
        $this->actingAsAdmin();

        $personnel = Personnel::factory()->create();

        $this->deleteJson("/api/v1/admin/personnel/{$personnel->id}")->assertOk();

        $this->assertSoftDeleted('personnel', ['id' => $personnel->id]);
        $this->getJson('/api/v1/admin/personnel')->assertOk()->assertJsonPath('meta.total', 0);
        $this->getJson("/api/v1/admin/personnel/{$personnel->id}")->assertNotFound();
    }

    public function test_search_matches_name_and_phone(): void
    {
        $this->actingAsAdmin();

        $personnel = Personnel::factory()->create(['first_name' => 'مریم', 'last_name' => 'کریمی']);
        $personnel->phones()->create(['phone' => '09129998877', 'is_primary' => true]);

        $this->getJson('/api/v1/admin/personnel?search=مریم')->assertOk()->assertJsonPath('meta.total', 1);
        $this->getJson('/api/v1/admin/personnel?search=09129998877')->assertOk()->assertJsonPath('meta.total', 1);
    }
}
