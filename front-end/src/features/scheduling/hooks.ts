"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  createHoliday,
  deleteHoliday,
  getWorkingHours,
  listExperts,
  listHolidays,
  saveWorkingHours,
} from "./api";
import type { DaySchedule, HolidayPayload } from "./types";

export const schedulingKeys = {
  experts: ["experts"] as const,
  workingHours: (expertId: number) => ["working-hours", expertId] as const,
  holidays: ["holidays"] as const,
};

export function useExperts() {
  return useQuery({ queryKey: schedulingKeys.experts, queryFn: listExperts });
}

export function useWorkingHours(expertId: number) {
  return useQuery({
    queryKey: schedulingKeys.workingHours(expertId),
    queryFn: () => getWorkingHours(expertId),
    enabled: expertId > 0,
  });
}

export function useSaveWorkingHours(expertId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (days: DaySchedule[]) => saveWorkingHours(expertId, days),
    onSuccess: () => {
      toast.success("ساعات کاری ذخیره شد.");
      queryClient.invalidateQueries({ queryKey: schedulingKeys.workingHours(expertId) });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useHolidays() {
  return useQuery({ queryKey: schedulingKeys.holidays, queryFn: listHolidays });
}

export function useCreateHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HolidayPayload) => createHoliday(payload),
    onSuccess: () => {
      toast.success("تعطیلی ثبت شد.");
      queryClient.invalidateQueries({ queryKey: schedulingKeys.holidays });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteHoliday(id),
    onSuccess: () => {
      toast.success("تعطیلی حذف شد.");
      queryClient.invalidateQueries({ queryKey: schedulingKeys.holidays });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
