/**
 * Client mirror of the backend SalaryCalculator, used for the live total in the
 * form. The server is still the source of truth (it recomputes on every save).
 */

/** A full shift counts as 8 × the hourly overtime rate. */
export const FULL_SHIFT_HOURS = 8;

export type SalaryInputs = {
  base_salary: string;
  overtime_hours: string;
  overtime_rate: string;
  full_shifts: string;
  commission: string;
  bonus: string;
  deduction: string;
};

export type SalaryBreakdown = {
  overtime_pay: number;
  full_shift_pay: number;
  total: number;
};

function toInt(value: string): number {
  const parsed = Number(value || 0);

  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0;
}

export function computeSalary(inputs: SalaryInputs): SalaryBreakdown {
  const base = toInt(inputs.base_salary);
  const overtimeHours = toInt(inputs.overtime_hours);
  const overtimeRate = toInt(inputs.overtime_rate);
  const fullShifts = toInt(inputs.full_shifts);
  const commission = toInt(inputs.commission);
  const bonus = toInt(inputs.bonus);
  const deduction = toInt(inputs.deduction);

  const overtimePay = overtimeHours * overtimeRate;
  const fullShiftPay = fullShifts * FULL_SHIFT_HOURS * overtimeRate;

  return {
    overtime_pay: overtimePay,
    full_shift_pay: fullShiftPay,
    total: base + overtimePay + fullShiftPay + commission + bonus - deduction,
  };
}
