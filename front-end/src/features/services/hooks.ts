"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  createService,
  createServiceLine,
  deleteService,
  deleteServiceLine,
  getService,
  listServiceLines,
  listServices,
  updateService,
  updateServiceLine,
  type ServiceListParams,
} from "./api";
import type { ServiceLinePayload, ServicePayload } from "./types";

export const serviceKeys = {
  lines: ["service-lines"] as const,
  services: (params: ServiceListParams) => ["services", params] as const,
  detail: (id: number) => ["services", "detail", id] as const,
};

export function useServiceLines() {
  return useQuery({
    queryKey: serviceKeys.lines,
    queryFn: listServiceLines,
  });
}

export function useService(id: number) {
  return useQuery({
    queryKey: serviceKeys.detail(id),
    queryFn: () => getService(id),
    enabled: id > 0,
  });
}

export function useServices(params: ServiceListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: serviceKeys.services(params),
    queryFn: () => listServices(params),
    enabled: options?.enabled ?? true,
  });
}

function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: serviceKeys.lines });
  queryClient.invalidateQueries({ queryKey: ["services"] });
}

export function useCreateServiceLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ServiceLinePayload) => createServiceLine(payload),
    onSuccess: () => {
      toast.success("لاین ثبت شد.");
      invalidateAll(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateServiceLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ServiceLinePayload }) =>
      updateServiceLine(id, payload),
    onSuccess: () => {
      toast.success("لاین به‌روزرسانی شد.");
      invalidateAll(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteServiceLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteServiceLine(id),
    onSuccess: () => {
      toast.success("لاین حذف شد.");
      invalidateAll(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ServicePayload) => createService(payload),
    onSuccess: () => {
      toast.success("سرویس ثبت شد.");
      invalidateAll(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ServicePayload }) =>
      updateService(id, payload),
    onSuccess: () => {
      toast.success("سرویس به‌روزرسانی شد.");
      invalidateAll(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteService(id),
    onSuccess: () => {
      toast.success("سرویس حذف شد.");
      invalidateAll(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
