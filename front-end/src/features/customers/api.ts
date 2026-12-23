import { apiClient } from "@/lib/api-client";
import type { Customer, CustomerPayload, Paginated } from "./types";

export type CustomerListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  service_line_id?: number;
  file_number?: number;
  national_id?: string;
  phone?: string;
  referrer?: string;
  birth_date_from?: string;
  birth_date_to?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export async function listCustomers(params: CustomerListParams): Promise<Paginated<Customer>> {
  const { data } = await apiClient.get<Paginated<Customer>>("/admin/customers", { params });

  return data;
}

export async function createCustomer(payload: CustomerPayload): Promise<Customer> {
  const { data } = await apiClient.post<Customer>("/admin/customers", payload);

  return data;
}

export async function getCustomer(id: number): Promise<Customer> {
  const { data } = await apiClient.get<Customer>(`/admin/customers/${id}`);

  return data;
}

export async function updateCustomer(id: number, payload: CustomerPayload): Promise<Customer> {
  const { data } = await apiClient.patch<Customer>(`/admin/customers/${id}`, payload);

  return data;
}

export async function deleteCustomer(id: number): Promise<void> {
  await apiClient.delete(`/admin/customers/${id}`);
}

/**
 * Highest file number + 1, offered as a suggestion. The manager still owns the
 * number and may overwrite it.
 */
export async function getNextFileNumber(): Promise<number> {
  const { data } = await apiClient.get<{ file_number: number }>(
    "/admin/customers/next-file-number",
  );

  return data.file_number;
}
