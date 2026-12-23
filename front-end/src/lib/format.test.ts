import { describe, expect, it } from "vitest";
import {
  formatCompactNumber,
  formatJalaliDate,
  formatNumber,
  formatToman,
  toJalaliParts,
} from "./format";

describe("format helpers", () => {
  it("formats numbers with Persian digits", () => {
    const result = formatNumber(1250);

    expect(result).not.toMatch(/[0-9]/);
    expect(result).toContain("۱");
  });

  it("appends the Toman unit", () => {
    expect(formatToman(5000)).toContain("تومان");
  });

  it("formats dates in the Jalali calendar using the Tehran timezone", () => {
    // 2024-03-20 09:00 UTC == 2024-03-20 12:30 in Asia/Tehran == 1 Farvardin 1403
    const result = formatJalaliDate("2024-03-20T09:00:00Z", { year: "numeric" });

    expect(result).toContain("۱۴۰۳");
  });

  it("returns Jalali date parts", () => {
    expect(toJalaliParts(new Date(2024, 2, 20))).toEqual({ jy: 1403, jm: 1, jd: 1 });
  });

  it("abbreviates large numbers for chart axes with Persian units", () => {
    expect(formatCompactNumber(12_500_000)).toBe("۱۲٫۵ میلیون");
    expect(formatCompactNumber(2_000_000_000)).toBe("۲ میلیارد");
    expect(formatCompactNumber(125_000)).toBe("۱۲۵ هزار");
    expect(formatCompactNumber(950)).toBe(formatNumber(950));
  });
});
