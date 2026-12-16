"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  getNextFileNumber,
  listCustomers,
  updateCustomer,
  type CustomerListParams,
} from "./api";
import type { CustomerPayload } from "./types";

export const customerKeys = {
  list: (params: CustomerListParams) => ["customers", params] as const,
  detail: (id: number) => ["customers", "detail", id] as const,
  nextFileNumber: ["customers", "next-file-number"] as const,
};

/** Suggested file number for a new customer (not reserved). */
export function useNextFileNumber(enabled = true) {
  return useQuery({
    queryKey: customerKeys.nextFileNumber,
    queryFn: () => getNextFileNumber(),
    enabled,
    staleTime: 0,
  });
}

export function useCustomers(params: CustomerListParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => listCustomers(params),
  });
}

export function useCustomer(id: number) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => getCustomer(id),
    enabled: id > 0,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CustomerPayload) => createCustomer(payload),
    onSuccess: () => {
      toast.success("مشتری ثبت شد.");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CustomerPayload }) =>
      updateCustomer(id, payload),
    onSuccess: () => {
      toast.success("اطلاعات مشتری به‌روزرسانی شد.");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteCustomer(id),
    onSuccess: () => {
      toast.success("مشتری حذف شد.");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
