import { apiClient } from "@/lib/api-client";
import type { DaySchedule, Expert, Holiday, HolidayPayload, WorkingHour } from "./types";

export async function listExperts(): Promise<Expert[]> {
  const { data } = await apiClient.get<Expert[]>("/admin/experts");

  return data;
}

export async function getWorkingHours(expertId: number): Promise<WorkingHour[]> {
  const { data } = await apiClient.get<WorkingHour[]>(`/admin/experts/${expertId}/working-hours`);

  return data;
}

export async function saveWorkingHours(
  expertId: number,
  days: DaySchedule[],
): Promise<WorkingHour[]> {
  const { data } = await apiClient.put<WorkingHour[]>(`/admin/experts/${expertId}/working-hours`, {
    days,
  });

  return data;
}

export async function listHolidays(): Promise<Holiday[]> {
  const { data } = await apiClient.get<Holiday[]>("/admin/holidays");

  return data;
}

export async function createHoliday(payload: HolidayPayload): Promise<Holiday> {
  const { data } = await apiClient.post<Holiday>("/admin/holidays", payload);

  return data;
}

export async function deleteHoliday(id: number): Promise<void> {
  await apiClient.delete(`/admin/holidays/${id}`);
}
