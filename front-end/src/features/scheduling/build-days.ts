import type { DaySchedule, WorkingHour } from "./types";
import { WEEKDAYS, toHm } from "./weekdays";

export function buildDays(hours: WorkingHour[]): DaySchedule[] {
  return WEEKDAYS.map((weekday) => {
    const dayHours = hours.filter((h) => h.weekday === weekday.value);

    return {
      weekday: weekday.value,
      is_active: dayHours.length > 0,
      shifts: dayHours.map((h) => ({
        start_time: toHm(h.start_time),
        end_time: toHm(h.end_time),
        shift_type: h.shift_type ?? "full_time",
        // Breaks are no longer used in the UI; drop them on the next save.
        breaks: [],
      })),
    };
  });
}
