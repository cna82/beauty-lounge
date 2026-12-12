import { toJalaali } from "jalaali-js";

const faNumberFormatter = new Intl.NumberFormat("fa-IR");

/** Format a number with Persian digits (e.g. 1,250). */
export function formatNumber(value: number): string {
  return faNumberFormatter.format(value);
}

/** Format a Toman amount with Persian digits. */
export function formatToman(value: number): string {
  return `${faNumberFormatter.format(value)} تومان`;
}

/**
 * Format a date for display using the Persian (Jalali) calendar.
 * Data must always be stored canonically (UTC/ISO) in the backend.
 */
export function formatJalaliDate(
  value: Date | string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const defaults: Intl.DateTimeFormatOptions = options ? {} : { dateStyle: "medium" };

  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    ...defaults,
    ...options,
  }).format(date);
}

export function formatJalaliDateTime(value: Date | string): string {
  return formatJalaliDate(value, { dateStyle: "medium", timeStyle: "short" });
}

/** Return Jalali date parts, useful for custom date pickers. */
export function toJalaliParts(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}
