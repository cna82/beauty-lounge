"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  createVisit,
  deleteVisit,
  getVisit,
  listExperts,
  listVisits,
  updateVisit,
  type VisitListParams,
} from "./api";
import type { VisitPayload } from "./types";

export const visitKeys = {
  list: (params: VisitListParams) => ["visits", params] as const,
  detail: (id: number) => ["visits", "detail", id] as const,
  experts: ["visits", "experts"] as const,
};

export function useVisits(params: VisitListParams) {
  return useQuery({ queryKey: visitKeys.list(params), queryFn: () => listVisits(params) });
}

export function useVisit(id: number) {
  return useQuery({
    queryKey: visitKeys.detail(id),
    queryFn: () => getVisit(id),
    enabled: id > 0,
  });
}

export function useExpertOptions() {
  return useQuery({ queryKey: visitKeys.experts, queryFn: listExperts });
}

export function useCreateVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VisitPayload) => createVisit(payload),
    onSuccess: () => {
      toast.success("خدمت ثبت شد.");
      queryClient.invalidateQueries({ queryKey: ["visits"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: VisitPayload }) =>
      updateVisit(id, payload),
    onSuccess: () => {
      toast.success("خدمت به‌روزرسانی شد.");
      queryClient.invalidateQueries({ queryKey: ["visits"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteVisit(id),
    onSuccess: () => {
      toast.success("خدمت حذف شد.");
      queryClient.invalidateQueries({ queryKey: ["visits"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
