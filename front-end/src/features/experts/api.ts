import { apiClient } from "@/lib/api-client";
import type { ExpertDetail, ExpertListItem, ExpertPayload } from "./types";

export async function listExperts(): Promise<ExpertListItem[]> {
  const { data } = await apiClient.get<ExpertListItem[]>("/admin/experts");

  return data;
}

export async function getExpert(id: number): Promise<ExpertDetail> {
  const { data } = await apiClient.get<ExpertDetail>(`/admin/experts/${id}`);

  return data;
}

export async function updateExpert(id: number, payload: ExpertPayload): Promise<ExpertDetail> {
  const { data } = await apiClient.patch<ExpertDetail>(`/admin/experts/${id}`, payload);

  return data;
}

export async function syncExpertServices(id: number, serviceIds: number[]): Promise<ExpertDetail> {
  const { data } = await apiClient.put<ExpertDetail>(`/admin/experts/${id}/services`, {
    service_ids: serviceIds,
  });

  return data;
}
