export type Expert = {
  id: number;
  name: string | null;
  phone: string;
};

export type BreakTime = {
  start_time: string;
  end_time: string;
};

export type Shift = {
  start_time: string;
  end_time: string;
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
  start_time: string;
  end_time: string;
  is_active: boolean;
  breaks: BreakTime[];
};

export type Holiday = {
  id: number;
  expert_id: number | null;
  expert: { id: number; name: string | null } | null;
  date: string;
  is_full_day: boolean;
  start_time: string | null;
  end_time: string | null;
  title: string | null;
};

export type HolidayPayload = {
  expert_id: number | null;
  date: string;
  is_full_day: boolean;
  start_time?: string | null;
  end_time?: string | null;
  title?: string | null;
};
