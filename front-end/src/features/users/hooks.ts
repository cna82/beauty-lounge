"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  createUser,
  deleteUser,
  getUser,
  listRoles,
  listUsers,
  updateUser,
  type UserListParams,
} from "./api";
import type { UserPayload } from "./types";

export const userKeys = {
  roles: ["roles"] as const,
  users: (params: UserListParams) => ["users", params] as const,
  detail: (id: number) => ["users", "detail", id] as const,
};

export function useRoles() {
  return useQuery({ queryKey: userKeys.roles, queryFn: listRoles });
}

export function useUsers(params: UserListParams) {
  return useQuery({
    queryKey: userKeys.users(params),
    queryFn: () => listUsers(params),
  });
}

export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => getUser(id),
    enabled: id > 0,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UserPayload) => createUser(payload),
    onSuccess: () => {
      toast.success("کاربر ایجاد شد.");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UserPayload }) => updateUser(id, payload),
    onSuccess: () => {
      toast.success("کاربر به‌روزرسانی شد.");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteUser(id),
    onSuccess: () => {
      toast.success("کاربر حذف شد.");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
