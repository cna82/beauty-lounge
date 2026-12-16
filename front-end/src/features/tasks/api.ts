import { apiClient } from "@/lib/api-client";
import type {
  AssignTaskPayload,
  MyTaskListParams,
  Paginated,
  Task,
  TaskListParams,
  TaskMeta,
  TaskPayload,
  TaskStatus,
} from "./types";

export async function listTasks(params: TaskListParams): Promise<Paginated<Task>> {
  const { data } = await apiClient.get<Paginated<Task>>("/admin/tasks", { params });

  return data;
}

export async function getTask(id: number): Promise<Task> {
  const { data } = await apiClient.get<Task>(`/admin/tasks/${id}`);

  return data;
}

export async function createTask(payload: TaskPayload): Promise<Task> {
  const { data } = await apiClient.post<Task>("/admin/tasks", payload);

  return data;
}

export async function assignTask(payload: AssignTaskPayload): Promise<Task[]> {
  const { data } = await apiClient.post<Task[]>("/admin/tasks/assign", payload);

  return data;
}

export async function updateTask(id: number, payload: Partial<TaskPayload>): Promise<Task> {
  const { data } = await apiClient.patch<Task>(`/admin/tasks/${id}`, payload);

  return data;
}

export async function deleteTask(id: number): Promise<void> {
  await apiClient.delete(`/admin/tasks/${id}`);
}

export async function getTaskMeta(): Promise<TaskMeta> {
  const { data } = await apiClient.get<TaskMeta>("/admin/tasks/meta");

  return data;
}

/** The signed-in expert's own tasks. */
export async function listMyTasks(params: MyTaskListParams): Promise<Paginated<Task>> {
  const { data } = await apiClient.get<Paginated<Task>>("/my/tasks", { params });

  return data;
}

export async function updateMyTaskStatus(id: number, status: TaskStatus): Promise<Task> {
  const { data } = await apiClient.patch<Task>(`/my/tasks/${id}/status`, { status });

  return data;
}
