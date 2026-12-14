<?php

namespace App\Modules\Personnel\Services;

/**
 * Single source of truth for the personnel salary formula. The same numbers
 * are recomputed on the server before every save — values coming from the
 * client are never trusted for the total.
 *
 *   overtime pay      = overtime_hours × overtime_rate
 *   full-shift pay    = full_shifts × FULL_SHIFT_HOURS × overtime_rate
 *   total             = base_salary
 *                       + overtime pay
 *                       + full-shift pay
 *                       + commission
 *                       + bonus
 *                       − deduction
 */
class SalaryCalculator
{
    /** A full shift is 8 hours, i.e. 8 × the hourly overtime rate. */
    public const FULL_SHIFT_HOURS = 8;

    /**
     * @param  array{base_salary?: int, overtime_hours?: int, overtime_rate?: int, full_shifts?: int, commission?: int, bonus?: int, deduction?: int}  $amounts
     * @return array{overtime_pay: int, full_shift_pay: int, total: int}
     */
    public function breakdown(array $amounts): array
    {
        $base = $this->int($amounts, 'base_salary');
        $overtimeHours = $this->int($amounts, 'overtime_hours');
        $overtimeRate = $this->int($amounts, 'overtime_rate');
        $fullShifts = $this->int($amounts, 'full_shifts');
        $commission = $this->int($amounts, 'commission');
        $bonus = $this->int($amounts, 'bonus');
        $deduction = $this->int($amounts, 'deduction');

        $overtimePay = $overtimeHours * $overtimeRate;
        $fullShiftPay = $fullShifts * self::FULL_SHIFT_HOURS * $overtimeRate;

        return [
            'overtime_pay' => $overtimePay,
            'full_shift_pay' => $fullShiftPay,
            'total' => $base + $overtimePay + $fullShiftPay + $commission + $bonus - $deduction,
        ];
    }

    /**
     * @param  array<string, mixed>  $amounts
     */
    private function int(array $amounts, string $key): int
    {
        return max(0, (int) ($amounts[$key] ?? 0));
    }
}
