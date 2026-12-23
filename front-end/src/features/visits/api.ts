import { apiClient } from "@/lib/api-client";
import type { ExpertOption, Paginated, Visit, VisitPayload } from "./types";

export type VisitListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  service_line_id?: number;
  from?: string;
  to?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export async function listVisits(params: VisitListParams): Promise<Paginated<Visit>> {
  const { data } = await apiClient.get<Paginated<Visit>>("/admin/visits", { params });

  return data;
}

export async function getVisit(id: number): Promise<Visit> {
  const { data } = await apiClient.get<Visit>(`/admin/visits/${id}`);

  return data;
}

export async function createVisit(payload: VisitPayload): Promise<Visit> {
  const { data } = await apiClient.post<Visit>("/admin/visits", payload);

  return data;
}

export async function updateVisit(id: number, payload: VisitPayload): Promise<Visit> {
  const { data } = await apiClient.patch<Visit>(`/admin/visits/${id}`, payload);

  return data;
}

export async function deleteVisit(id: number): Promise<void> {
  await apiClient.delete(`/admin/visits/${id}`);
}

export async function listExperts(): Promise<ExpertOption[]> {
  const { data } = await apiClient.get<ExpertOption[]>("/admin/experts");

  return data;
}
