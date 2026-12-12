import { apiClient } from "@/lib/api-client";
import type { DashboardData } from "./types";

export async function getDashboard(): Promise<DashboardData> {
  const { data } = await apiClient.get<DashboardData>("/admin/reports/dashboard");

  return data;
}
