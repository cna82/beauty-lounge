import { apiClient } from "@/lib/api-client";
import type { DaySchedule, Holiday, HolidayPayload, ScheduleKind, WorkingHour } from "./types";

export async function getWorkingHours(): Promise<WorkingHour[]> {
  const { data } = await apiClient.get<WorkingHour[]>("/admin/working-hours");

  return data;
}

export async function saveWorkingHours(days: DaySchedule[]): Promise<WorkingHour[]> {
  const { data } = await apiClient.put<WorkingHour[]>("/admin/working-hours", { days });

  return data;
}

export async function listHolidays(kind: ScheduleKind): Promise<Holiday[]> {
  const { data } = await apiClient.get<Holiday[]>("/admin/holidays", { params: { kind } });

  return data;
}

export async function createHoliday(payload: HolidayPayload): Promise<Holiday> {
  const { data } = await apiClient.post<Holiday>("/admin/holidays", payload);

  return data;
}

export async function deleteHoliday(id: number): Promise<void> {
  await apiClient.delete(`/admin/holidays/${id}`);
}
