"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  assignTask,
  createTask,
  deleteTask,
  getTask,
  getTaskMeta,
  listMyTasks,
  listTasks,
  updateMyTaskStatus,
  updateTask,
} from "./api";
import type {
  AssignTaskPayload,
  MyTaskListParams,
  TaskListParams,
  TaskPayload,
  TaskStatus,
} from "./types";

export const taskKeys = {
  list: (params: TaskListParams) => ["tasks", params] as const,
  detail: (id: number) => ["tasks", "detail", id] as const,
  meta: ["tasks", "meta"] as const,
  mine: (params: MyTaskListParams) => ["my-tasks", params] as const,
};

export function useTasks(params: TaskListParams) {
  return useQuery({ queryKey: taskKeys.list(params), queryFn: () => listTasks(params) });
}

export function useTask(id: number) {
  return useQuery({ queryKey: taskKeys.detail(id), queryFn: () => getTask(id), enabled: id > 0 });
}

export function useTaskMeta() {
  return useQuery({ queryKey: taskKeys.meta, queryFn: () => getTaskMeta() });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TaskPayload) => createTask(payload),
    onSuccess: () => {
      toast.success("وظیفه ثبت شد.");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAssignTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AssignTaskPayload) => assignTask(payload),
    onSuccess: (tasks) => {
      toast.success(`${tasks.length} وظیفه برای کارشناسان ارسال شد.`);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<TaskPayload> }) =>
      updateTask(id, payload),
    onSuccess: () => {
      toast.success("وظیفه به‌روزرسانی شد.");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteTask(id),
    onSuccess: () => {
      toast.success("وظیفه حذف شد.");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useMyTasks(params: MyTaskListParams) {
  return useQuery({ queryKey: taskKeys.mine(params), queryFn: () => listMyTasks(params) });
}

export function useUpdateMyTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TaskStatus }) =>
      updateMyTaskStatus(id, status),
    onSuccess: () => {
      toast.success("وضعیت وظیفه به‌روزرسانی شد.");
      queryClient.invalidateQueries({ queryKey: ["my-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
