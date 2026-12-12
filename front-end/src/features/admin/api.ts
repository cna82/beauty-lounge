import { apiClient } from "@/lib/api-client";

export type AdminDashboard = {
  users: {
    total: number;
    admins: number;
    experts: number;
    customers: number;
  };
};

export async function fetchAdminDashboard(): Promise<AdminDashboard> {
  const { data } = await apiClient.get<AdminDashboard>("/admin/dashboard");

  return data;
}
