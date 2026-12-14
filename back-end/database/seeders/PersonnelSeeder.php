<?php

namespace Database\Seeders;

use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Personnel\Services\SalaryCalculator;
use Illuminate\Database\Seeder;

/**
 * Local-only sample personnel (one of each type) so the panel and the salary
 * calculator can be explored before real records exist.
 */
class PersonnelSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local') || Personnel::query()->exists()) {
            return;
        }

        $calculator = app(SalaryCalculator::class);

        $samples = [
            PersonnelType::Secretary->value => ['زهرا', 'احمدی', '09121110001'],
            PersonnelType::Operator->value => ['مریم', 'کریمی', '09121110002'],
            PersonnelType::Doctor->value => ['علی', 'رضایی', '09121110003'],
            PersonnelType::Facial->value => ['نگار', 'یوسفی', '09121110004'],
            PersonnelType::Slimming->value => ['سارا', 'موسوی', '09121110005'],
        ];

        foreach ($samples as $type => [$first, $last, $phone]) {
            $personnelType = PersonnelType::from($type);

            $amounts = [
                'base_salary' => 8_000_000,
                'overtime_hours' => 4,
                'overtime_rate' => 150_000,
                'full_shifts' => 1,
                'commission' => 500_000,
                'bonus' => 300_000,
                'deduction' => 0,
            ];

            $personnel = Personnel::factory()->ofType($personnelType)->create([
                'first_name' => $first,
                'last_name' => $last,
                'start_date' => now()->subMonths(6)->toDateString(),
                'end_date' => now()->addDays(20)->toDateString(),
                ...$amounts,
                'total_salary' => $calculator->breakdown($amounts)['total'],
            ]);

            $personnel->phones()->create(['phone' => $phone, 'is_primary' => true]);

            if ($personnelType->requiresGuarantor()) {
                $guarantor = $personnel->guarantor()->create([
                    'first_name' => 'حسن',
                    'last_name' => 'نمونه',
                    'national_id' => '1234567891',
                    'birth_date' => '1985-05-10',
                ]);
                $guarantor->phones()->create(['phone' => '09351110009', 'is_primary' => true]);
            }
        }
    }
}
