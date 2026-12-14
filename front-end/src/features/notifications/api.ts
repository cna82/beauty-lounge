import { apiClient } from "@/lib/api-client";
import type { AppNotification, NotificationListParams, Paginated } from "./types";

export async function listNotifications(
  params: NotificationListParams,
): Promise<Paginated<AppNotification>> {
  const { data } = await apiClient.get<Paginated<AppNotification>>("/admin/notifications", {
    params,
  });

  return data;
}

export async function fetchUnreadCount(): Promise<number> {
  const { data } = await apiClient.get<{ count: number }>("/admin/notifications/unread-count");

  return data.count;
}

export async function markNotificationRead(id: string): Promise<AppNotification> {
  const { data } = await apiClient.post<AppNotification>(`/admin/notifications/${id}/read`);

  return data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post("/admin/notifications/read-all");
}
