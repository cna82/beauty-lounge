<?php

namespace Tests\Unit;

use App\Modules\Personnel\Services\SalaryCalculator;
use PHPUnit\Framework\TestCase;

class SalaryCalculatorTest extends TestCase
{
    public function test_it_computes_overtime_full_shifts_and_total(): void
    {
        $result = (new SalaryCalculator)->breakdown([
            'base_salary' => 10_000_000,
            'overtime_hours' => 5,
            'overtime_rate' => 200_000,
            'full_shifts' => 2,
            'commission' => 1_000_000,
            'bonus' => 500_000,
            'deduction' => 300_000,
        ]);

        $this->assertSame(1_000_000, $result['overtime_pay']);
        $this->assertSame(3_200_000, $result['full_shift_pay']);
        $this->assertSame(15_400_000, $result['total']);
    }

    public function test_missing_amounts_default_to_zero(): void
    {
        $this->assertSame(0, (new SalaryCalculator)->breakdown([])['total']);
    }

    public function test_negative_inputs_are_clamped(): void
    {
        $result = (new SalaryCalculator)->breakdown([
            'base_salary' => -100,
            'overtime_hours' => -3,
            'deduction' => -50,
        ]);

        $this->assertSame(0, $result['total']);
    }
}
