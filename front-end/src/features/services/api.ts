import { apiClient } from "@/lib/api-client";
import type { Paginated, Service, ServiceLine, ServiceLinePayload, ServicePayload } from "./types";

export async function listServiceLines(): Promise<ServiceLine[]> {
  const { data } = await apiClient.get<ServiceLine[]>("/admin/service-lines");

  return data;
}

export async function createServiceLine(payload: ServiceLinePayload): Promise<ServiceLine> {
  const { data } = await apiClient.post<ServiceLine>("/admin/service-lines", payload);

  return data;
}

export async function updateServiceLine(
  id: number,
  payload: ServiceLinePayload,
): Promise<ServiceLine> {
  const { data } = await apiClient.put<ServiceLine>(`/admin/service-lines/${id}`, payload);

  return data;
}

export async function deleteServiceLine(id: number): Promise<void> {
  await apiClient.delete(`/admin/service-lines/${id}`);
}

export type ServiceListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  service_line_id?: number;
  is_active?: boolean;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export async function listServices(params: ServiceListParams): Promise<Paginated<Service>> {
  const { data } = await apiClient.get<Paginated<Service>>("/admin/services", { params });

  return data;
}

export async function createService(payload: ServicePayload): Promise<Service> {
  const { data } = await apiClient.post<Service>("/admin/services", payload);

  return data;
}

export async function getService(id: number): Promise<Service> {
  const { data } = await apiClient.get<Service>(`/admin/services/${id}`);

  return data;
}

export async function updateService(id: number, payload: ServicePayload): Promise<Service> {
  const { data } = await apiClient.put<Service>(`/admin/services/${id}`, payload);

  return data;
}

export async function deleteService(id: number): Promise<void> {
  await apiClient.delete(`/admin/services/${id}`);
}
