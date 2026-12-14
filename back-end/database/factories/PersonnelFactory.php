<?php

namespace Database\Factories;

use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Personnel>
 */
class PersonnelFactory extends Factory
{
    protected $model = Personnel::class;

    private static int $sequence = 100000000;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'type' => PersonnelType::Secretary->value,
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'national_id' => $this->uniqueNationalId(),
            'address' => fake()->address(),
            'birth_date' => fake()->dateTimeBetween('-55 years', '-20 years')->format('Y-m-d'),
            'start_date' => fake()->dateTimeBetween('-5 years', '-1 month')->format('Y-m-d'),
            'end_date' => null,
            'base_salary' => 0,
        ];
    }

    public function ofType(PersonnelType $type): static
    {
        return $this->state(function () use ($type): array {
            $state = ['type' => $type->value];

            if ($type->hasCustomerCounts()) {
                $state['happy_customers'] = fake()->numberBetween(0, 500);
                $state['unhappy_customers'] = fake()->numberBetween(0, 100);
            }

            if ($type->hasReferralCount()) {
                $state['referral_count'] = fake()->numberBetween(0, 500);
            }

            return $state;
        });
    }

    public function withContractEnd(string $endDate): static
    {
        return $this->state(fn (): array => ['end_date' => $endDate]);
    }

    private function uniqueNationalId(): string
    {
        $base = str_pad((string) self::$sequence++, 9, '0', STR_PAD_LEFT);
        $sum = 0;
        foreach (str_split($base) as $index => $digit) {
            $sum += ((int) $digit) * (10 - $index);
        }
        $remainder = $sum % 11;
        $check = $remainder < 2 ? $remainder : 11 - $remainder;

        return $base.$check;
    }
}
