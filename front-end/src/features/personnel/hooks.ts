"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  createPersonnel,
  deletePersonnel,
  getPersonnel,
  listPersonnel,
  updatePersonnel,
} from "./api";
import type { PersonnelListParams, PersonnelPayload } from "./types";

export const personnelKeys = {
  list: (params: PersonnelListParams) => ["personnel", params] as const,
  detail: (id: number) => ["personnel", "detail", id] as const,
};

export function usePersonnelList(params: PersonnelListParams) {
  return useQuery({
    queryKey: personnelKeys.list(params),
    queryFn: () => listPersonnel(params),
  });
}

export function usePersonnel(id: number) {
  return useQuery({
    queryKey: personnelKeys.detail(id),
    queryFn: () => getPersonnel(id),
    enabled: id > 0,
  });
}

export function useCreatePersonnel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PersonnelPayload) => createPersonnel(payload),
    onSuccess: () => {
      toast.success("پرسنل ثبت شد.");
      queryClient.invalidateQueries({ queryKey: ["personnel"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdatePersonnel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PersonnelPayload }) =>
      updatePersonnel(id, payload),
    onSuccess: () => {
      toast.success("اطلاعات پرسنل به‌روزرسانی شد.");
      queryClient.invalidateQueries({ queryKey: ["personnel"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeletePersonnel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deletePersonnel(id),
    onSuccess: () => {
      toast.success("پرسنل حذف شد.");
      queryClient.invalidateQueries({ queryKey: ["personnel"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
