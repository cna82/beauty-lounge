import { describe, expect, it } from "vitest";
import { countDigitChars, positionAfterDigit, toEnglishDigits, toPersianDigits } from "./digits";
import { numberToPersianWords, tomanToWords } from "./number-words";
import { formatMoney, formatTomanValue, groupDigits, moneyToNumber } from "./money";
import { isValidIranianMobile, isValidIranianNationalId, isValidIranianPhone } from "./validation";

describe("digits", () => {
  it("converts Persian and Arabic digits to Latin", () => {
    expect(toEnglishDigits("۰۹۱۲")).toBe("0912");
    expect(toEnglishDigits("٠٩١٢")).toBe("0912");
    expect(toEnglishDigits("abc۱۲۳")).toBe("abc123");
  });

  it("converts Latin digits to Persian", () => {
    expect(toPersianDigits(1234)).toBe("۱۲۳۴");
    expect(toPersianDigits("Phone 5")).toBe("Phone ۵");
  });

  it("counts digit characters", () => {
    expect(countDigitChars("۱,۲۰۰")).toBe(4);
    expect(countDigitChars("abc")).toBe(0);
  });

  it("finds the position after the n-th digit", () => {
    expect(positionAfterDigit("1,200", 3)).toBe(4);
    expect(positionAfterDigit("۱٬۲۰۰", 4)).toBe(5);
    expect(positionAfterDigit("12", 0)).toBe(0);
  });
});

describe("numberToPersianWords", () => {
  it("handles small numbers", () => {
    expect(numberToPersianWords(0)).toBe("صفر");
    expect(numberToPersianWords(1)).toBe("یک");
    expect(numberToPersianWords(10)).toBe("ده");
    expect(numberToPersianWords(19)).toBe("نوزده");
    expect(numberToPersianWords(21)).toBe("بیست و یک");
    expect(numberToPersianWords(100)).toBe("صد");
    expect(numberToPersianWords(101)).toBe("صد و یک");
    expect(numberToPersianWords(999)).toBe("نهصد و نود و نه");
  });

  it("handles large numbers", () => {
    expect(numberToPersianWords(1000)).toBe("یک هزار");
    expect(numberToPersianWords(1200000)).toBe("یک میلیون و دویست هزار");
    expect(numberToPersianWords(1000000000)).toBe("یک میلیارد");
    expect(numberToPersianWords(1234567)).toBe(
      "یک میلیون و دویست و سی و چهار هزار و پانصد و شصت و هفت",
    );
  });

  it("appends the Toman unit", () => {
    expect(tomanToWords(1200000)).toContain("تومان");
  });
});

describe("money", () => {
  it("groups digits with the thousands separator", () => {
    expect(groupDigits("1200000")).toBe("1,200,000");
    expect(groupDigits("۵۰۰")).toBe("500");
    expect(groupDigits("")).toBe("");
  });

  it("formats with Persian digits", () => {
    expect(formatMoney("1200000")).toBe("۱,۲۰۰,۰۰۰");
    expect(formatTomanValue("1200000")).toBe("۱,۲۰۰,۰۰۰ تومان");
  });

  it("parses formatted and Persian values back to numbers", () => {
    expect(moneyToNumber("۱,۲۰۰,۰۰۰")).toBe(1200000);
    expect(moneyToNumber("5000")).toBe(5000);
    expect(moneyToNumber("")).toBe(0);
  });
});

describe("validation", () => {
  it("validates Iranian national IDs", () => {
    expect(isValidIranianNationalId("1234567891")).toBe(true);
    expect(isValidIranianNationalId("۱۲۳۴۵۶۷۸۹۱")).toBe(true);
    expect(isValidIranianNationalId("1234567890")).toBe(false);
    expect(isValidIranianNationalId("1111111111")).toBe(false);
    expect(isValidIranianNationalId("123")).toBe(false);
  });

  it("validates Iranian mobile numbers", () => {
    expect(isValidIranianMobile("09123456789")).toBe(true);
    expect(isValidIranianMobile("۰۹۱۲۳۴۵۶۷۸۹")).toBe(true);
    expect(isValidIranianMobile("0912345678")).toBe(false);
  });

  it("accepts landlines for phone fields", () => {
    expect(isValidIranianPhone("02123456789")).toBe(true);
    expect(isValidIranianPhone("09123456789")).toBe(true);
    expect(isValidIranianPhone("12345")).toBe(false);
  });
});
