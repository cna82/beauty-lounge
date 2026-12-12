export type BreakTime = {
  start_time: string;
  end_time: string;
};

export type ShiftType = "full_time" | "part_time";

export type Shift = {
  start_time: string;
  end_time: string;
  shift_type: ShiftType;
  breaks: BreakTime[];
};

export type DaySchedule = {
  weekday: number;
  is_active: boolean;
  shifts: Shift[];
};

export type WorkingHour = {
  id: number;
  weekday: number;
  shift_type: ShiftType;
  start_time: string;
  end_time: string;
  is_active: boolean;
  breaks: BreakTime[];
};

export type ScheduleKind = "holiday" | "blocked";

export type Holiday = {
  id: number;
  expert_id: number | null;
  expert: { id: number; name: string | null } | null;
  date: string;
  kind: ScheduleKind;
  is_full_day: boolean;
  start_time: string | null;
  end_time: string | null;
  title: string | null;
};

export type HolidayPayload = {
  date: string;
  kind: ScheduleKind;
  is_full_day: boolean;
  start_time?: string | null;
  end_time?: string | null;
  title?: string | null;
};
