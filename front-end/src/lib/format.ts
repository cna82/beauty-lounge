import { toJalaali } from "jalaali-js";

const faNumberFormatter = new Intl.NumberFormat("fa-IR");
const faCompactFormatter = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });

/** Format a number with Persian digits (e.g. 1,250). */
export function formatNumber(value: number): string {
  return faNumberFormatter.format(value);
}

/** Format a Toman amount with Persian digits. */
export function formatToman(value: number): string {
  return `${faNumberFormatter.format(value)} تومان`;
}

/**
 * Compact Persian number for chart axes, e.g. 12_500_000 → «۱۲٫۵ میلیون».
 * Tooltips keep the full amount — only axis ticks are abbreviated.
 */
export function formatCompactNumber(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  const scaled = (divisor: number, suffix: string): string =>
    `${sign}${faCompactFormatter.format(abs / divisor)} ${suffix}`;

  if (abs >= 1_000_000_000) return scaled(1_000_000_000, "میلیارد");
  if (abs >= 1_000_000) return scaled(1_000_000, "میلیون");
  if (abs >= 1_000) return scaled(1_000, "هزار");

  return formatNumber(value);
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

/** Short Jalali form, e.g. "۱ فروردین ۱۴۰۳". */
export function formatJalaliShort(value: Date | string): string {
  return formatJalaliDate(value, { day: "numeric", month: "long", year: "numeric" });
}

/** Jalali form with weekday, e.g. "شنبه ۱ فروردین ۱۴۰۳". */
export function formatJalaliWeekday(value: Date | string): string {
  return formatJalaliDate(value, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Month/year only, e.g. "فروردین ۱۴۰۳". */
export function formatJalaliMonthYear(value: Date | string): string {
  return formatJalaliDate(value, { month: "long", year: "numeric" });
}

/** Format a percentage with Persian digits (e.g. "۱۲٪"). */
export function formatPercent(value: number): string {
  return `${faNumberFormatter.format(Math.round(value))}٪`;
}

/** Human Persian duration from a minute count (e.g. "۱ ساعت و ۳۰ دقیقه"). */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${faNumberFormatter.format(hours)} ساعت`);
  if (mins > 0) parts.push(`${faNumberFormatter.format(mins)} دقیقه`);

  return parts.length ? parts.join(" و ") : "۰ دقیقه";
}

/** Today's date as an ISO (Gregorian) date string, for default values. */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Return Jalali date parts, useful for custom date pickers. */
export function toJalaliParts(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;

  return toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}
