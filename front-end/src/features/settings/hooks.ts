"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import { getSettings, resetSettings, updateSettings } from "./api";
import type { OperationalSettingsPayload } from "./types";

export const settingsKeys = {
  all: ["settings"] as const,
};

export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: getSettings,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: OperationalSettingsPayload) => updateSettings(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKeys.all, data);
      toast.success("تنظیمات با موفقیت ذخیره شد.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useResetSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKeys.all, data);
      toast.success("تنظیمات به مقادیر پیش‌فرض بازگردانی شد.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
