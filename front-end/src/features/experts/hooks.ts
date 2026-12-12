"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import { getExpert, listExperts, syncExpertServices, updateExpert } from "./api";
import type { ExpertPayload } from "./types";

export const expertKeys = {
  list: ["experts"] as const,
  detail: (id: number) => ["experts", "detail", id] as const,
};

export function useExpertList() {
  return useQuery({ queryKey: expertKeys.list, queryFn: listExperts });
}

export function useExpert(id: number) {
  return useQuery({
    queryKey: expertKeys.detail(id),
    queryFn: () => getExpert(id),
    enabled: id > 0,
  });
}

export function useUpdateExpert(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ExpertPayload) => updateExpert(id, payload),
    onSuccess: () => {
      toast.success("پروفایل کارشناس ذخیره شد.");
      queryClient.invalidateQueries({ queryKey: expertKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: expertKeys.list });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useSyncExpertServices(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (serviceIds: number[]) => syncExpertServices(id, serviceIds),
    onSuccess: () => {
      toast.success("سرویس‌های کارشناس ذخیره شد.");
      queryClient.invalidateQueries({ queryKey: expertKeys.detail(id) });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
