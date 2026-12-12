export const WEEKDAYS = [
  { value: 0, label: "شنبه" },
  { value: 1, label: "یکشنبه" },
  { value: 2, label: "دوشنبه" },
  { value: 3, label: "سه‌شنبه" },
  { value: 4, label: "چهارشنبه" },
  { value: 5, label: "پنجشنبه" },
  { value: 6, label: "جمعه" },
] as const;

export function weekdayLabel(value: number): string {
  return WEEKDAYS.find((day) => day.value === value)?.label ?? String(value);
}

/** Convert an API time (HH:MM:SS) to an <input type="time"> value (HH:MM). */
export function toHm(value: string): string {
  return value.slice(0, 5);
}
