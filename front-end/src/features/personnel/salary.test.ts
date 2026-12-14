import { describe, expect, it } from "vitest";
import { computeSalary } from "./salary";

describe("computeSalary", () => {
  it("mirrors the backend formula", () => {
    const result = computeSalary({
      base_salary: "10000000",
      overtime_hours: "5",
      overtime_rate: "200000",
      full_shifts: "2",
      commission: "1000000",
      bonus: "500000",
      deduction: "300000",
    });

    expect(result.overtime_pay).toBe(1_000_000);
    expect(result.full_shift_pay).toBe(3_200_000);
    expect(result.total).toBe(15_400_000);
  });

  it("treats empty values as zero", () => {
    const result = computeSalary({
      base_salary: "",
      overtime_hours: "",
      overtime_rate: "",
      full_shifts: "",
      commission: "",
      bonus: "",
      deduction: "",
    });

    expect(result.total).toBe(0);
  });
});
