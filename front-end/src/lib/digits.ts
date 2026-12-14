/**
 * Digit helpers. The UI shows Persian digits, but keyboards, paste buffers and
 * APIs can contain Persian (۰-۹), Arabic (٠-٩) or Latin (0-9) digits — and
 * decimal/grouping separators in either script. Normalize to Latin on the way
 * in, render Persian on the way out.
 */

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const LATIN_DIGITS = "0123456789";

/** Matches a single digit character in any supported script. */
export const DIGIT_CHAR = /[0-9۰-۹٠-٩]/;

/** Convert every Persian/Arabic digit to its Latin equivalent. */
export function toEnglishDigits(input: string): string {
  let output = "";
  for (const char of input) {
    const persianIndex = PERSIAN_DIGITS.indexOf(char);
    if (persianIndex > -1) {
      output += LATIN_DIGITS[persianIndex];
      continue;
    }
    const arabicIndex = ARABIC_DIGITS.indexOf(char);
    if (arabicIndex > -1) {
      output += LATIN_DIGITS[arabicIndex];
      continue;
    }
    output += char;
  }

  return output;
}

/** Convert every Latin digit to its Persian equivalent. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/** Convert Persian/Arabic digits to Latin and strip the Persian thousands separator (٬). */
export function normalizeDigits(input: string): string {
  return toEnglishDigits(input).replace(/[٬،,]/g, "");
}

/** Count digit characters (any script) in a string. */
export function countDigitChars(input: string): number {
  let count = 0;
  for (const char of input) {
    if (DIGIT_CHAR.test(char)) count += 1;
  }

  return count;
}

/**
 * Character index right after the n-th digit (any script) in `input`.
 * Used to keep the caret from jumping while a value is reformatted on type.
 */
export function positionAfterDigit(input: string, n: number): number {
  if (n <= 0) return 0;

  let seen = 0;
  for (let index = 0; index < input.length; index += 1) {
    if (DIGIT_CHAR.test(input[index])) {
      seen += 1;
      if (seen === n) return index + 1;
    }
  }

  return input.length;
}

/** Strip everything except digits (any script normalized to Latin). */
export function digitsOnly(input: string): string {
  return toEnglishDigits(input).replace(/\D/g, "");
}
