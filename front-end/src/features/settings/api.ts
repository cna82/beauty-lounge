import { apiClient } from "@/lib/api-client";
import type { OperationalSettings, OperationalSettingsPayload } from "./types";

export async function getSettings(): Promise<OperationalSettings> {
  const { data } = await apiClient.get<{ data: OperationalSettings }>("/admin/settings");

  return data.data;
}

export async function updateSettings(
  payload: OperationalSettingsPayload,
): Promise<OperationalSettings> {
  const { data } = await apiClient.put<{ data: OperationalSettings }>("/admin/settings", payload);

  return data.data;
}

export async function resetSettings(): Promise<OperationalSettings> {
  const { data } = await apiClient.post<{ data: OperationalSettings }>("/admin/settings/reset");

  return data.data;
}
