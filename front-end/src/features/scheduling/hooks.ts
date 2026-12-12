"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  createHoliday,
  deleteHoliday,
  getWorkingHours,
  listHolidays,
  saveWorkingHours,
} from "./api";
import type { DaySchedule, HolidayPayload, ScheduleKind } from "./types";

export const schedulingKeys = {
  workingHours: ["working-hours"] as const,
  holidays: (kind: ScheduleKind) => ["holidays", kind] as const,
};

export function useWorkingHours() {
  return useQuery({ queryKey: schedulingKeys.workingHours, queryFn: getWorkingHours });
}

export function useSaveWorkingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (days: DaySchedule[]) => saveWorkingHours(days),
    onSuccess: () => {
      toast.success("ساعات کاری ذخیره شد.");
      queryClient.invalidateQueries({ queryKey: schedulingKeys.workingHours });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useHolidays(kind: ScheduleKind) {
  return useQuery({
    queryKey: schedulingKeys.holidays(kind),
    queryFn: () => listHolidays(kind),
  });
}

export function useCreateHoliday(kind: ScheduleKind) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HolidayPayload) => createHoliday(payload),
    onSuccess: () => {
      toast.success("ثبت شد.");
      queryClient.invalidateQueries({ queryKey: schedulingKeys.holidays(kind) });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteHoliday(kind: ScheduleKind) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteHoliday(id),
    onSuccess: () => {
      toast.success("حذف شد.");
      queryClient.invalidateQueries({ queryKey: schedulingKeys.holidays(kind) });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
