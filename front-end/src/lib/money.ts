import { digitsOnly, toPersianDigits } from "./digits";

/**
 * Money helpers for Toman amounts. The canonical value is always a string of
 * Latin digits ("1200000"); formatting only adds grouping separators and,
 * optionally, Persian digits — the raw value sent to the API is never mutated.
 */

/** Insert the thousands separator (comma) into a raw digit string. */
export function groupDigits(raw: string): string {
  const normalized = digitsOnly(raw);
  if (!normalized) return "";

  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Format a raw digit string for display, optionally with Persian digits. */
export function formatMoney(raw: string, options?: { persian?: boolean }): string {
  const formatted = groupDigits(raw);

  return options?.persian === false ? formatted : toPersianDigits(formatted);
}

/** Format a raw digit string as a Toman amount, e.g. "۱,۲۰۰,۰۰۰ تومان". */
export function formatTomanValue(raw: string): string {
  const formatted = formatMoney(raw);
  if (!formatted) return "";

  return `${formatted} تومان`;
}

/** Parse a (possibly formatted, possibly Persian) money string into a number. */
export function moneyToNumber(raw: string): number {
  const normalized = digitsOnly(raw);
  if (!normalized) return 0;

  const value = Number(normalized);

  return Number.isFinite(value) ? value : 0;
}

/** Convert a number to a raw digit string (no separators). */
export function numberToRawDigits(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";

  return String(Math.max(0, Math.trunc(value)));
}
