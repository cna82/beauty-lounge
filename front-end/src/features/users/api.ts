import { apiClient } from "@/lib/api-client";
import type { Paginated, User, UserPayload } from "./types";

export type UserListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  role?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export async function listUsers(params: UserListParams): Promise<Paginated<User>> {
  const { data } = await apiClient.get<Paginated<User>>("/admin/users", { params });

  return data;
}

export async function listRoles(): Promise<string[]> {
  const { data } = await apiClient.get<{ data: string[] }>("/admin/roles");

  return data.data;
}

export async function createUser(payload: UserPayload): Promise<User> {
  const { data } = await apiClient.post<User>("/admin/users", payload);

  return data;
}

export async function getUser(id: number): Promise<User> {
  const { data } = await apiClient.get<User>(`/admin/users/${id}`);

  return data;
}

export async function updateUser(id: number, payload: UserPayload): Promise<User> {
  const { data } = await apiClient.patch<User>(`/admin/users/${id}`, payload);

  return data;
}

export async function deleteUser(id: number): Promise<void> {
  await apiClient.delete(`/admin/users/${id}`);
}
