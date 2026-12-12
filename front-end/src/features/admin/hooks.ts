"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchAdminDashboard } from "./api";

export const adminKeys = {
  dashboard: ["admin", "dashboard"] as const,
};

export function useAdminDashboard() {
  return useQuery({
    queryKey: adminKeys.dashboard,
    queryFn: fetchAdminDashboard,
  });
}
