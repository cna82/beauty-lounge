import { digitsOnly } from "./digits";

/** Normalize a national ID / phone input to Latin digits only. */
export function normalizeNumericInput(input: string): string {
  return digitsOnly(input);
}

/**
 * Validate an Iranian national ID (کد ملی) using the official check-digit
 * algorithm. Accepts Persian/Arabic digits.
 */
export function isValidIranianNationalId(value: string): boolean {
  const code = digitsOnly(value);
  if (code.length !== 10) return false;

  // A known-invalid pattern: every digit identical (e.g. 1111111111).
  if (/^(\d)\1{9}$/.test(code)) return false;

  const checkDigit = Number(code[9]);
  let sum = 0;
  for (let index = 0; index < 9; index += 1) {
    sum += Number(code[index]) * (10 - index);
  }

  const remainder = sum % 11;

  return remainder < 2 ? checkDigit === remainder : checkDigit === 11 - remainder;
}

/** Validate an Iranian mobile number (۰۹xxxxxxxxx). */
export function isValidIranianMobile(value: string): boolean {
  return /^09\d{9}$/.test(digitsOnly(value));
}

/** Validate an Iranian phone number — mobile or landline. */
export function isValidIranianPhone(value: string): boolean {
  return /^(09\d{9}|0[1-8]\d{8,9})$/.test(digitsOnly(value));
}
