import { apiClient } from "@/lib/api-client";
import type { Personnel, PersonnelListParams, PersonnelPayload, Paginated } from "./types";

export async function listPersonnel(params: PersonnelListParams): Promise<Paginated<Personnel>> {
  const { data } = await apiClient.get<Paginated<Personnel>>("/admin/personnel", { params });

  return data;
}

export async function getPersonnel(id: number): Promise<Personnel> {
  const { data } = await apiClient.get<Personnel>(`/admin/personnel/${id}`);

  return data;
}

export async function createPersonnel(payload: PersonnelPayload): Promise<Personnel> {
  const { data } = await apiClient.post<Personnel>("/admin/personnel", payload);

  return data;
}

export async function updatePersonnel(id: number, payload: PersonnelPayload): Promise<Personnel> {
  const { data } = await apiClient.patch<Personnel>(`/admin/personnel/${id}`, payload);

  return data;
}

export async function deletePersonnel(id: number): Promise<void> {
  await apiClient.delete(`/admin/personnel/${id}`);
}
