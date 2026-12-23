import { apiClient } from "@/lib/api-client";
import type {
  BookingListParams,
  BookingRequest,
  BookingStatus,
  ContactMessage,
  InboxListParams,
  Paginated,
} from "./types";

// ---- Contact messages -----------------------------------------------------

export async function listContactMessages(
  params: InboxListParams,
): Promise<Paginated<ContactMessage>> {
  const { data } = await apiClient.get<Paginated<ContactMessage>>("/admin/contact-messages", {
    params,
  });

  return data;
}

export async function fetchContactUnreadCount(): Promise<number> {
  const { data } = await apiClient.get<{ count: number }>("/admin/contact-messages/unread-count");

  return data.count;
}

export async function markContactMessageRead(id: number): Promise<ContactMessage> {
  const { data } = await apiClient.post<ContactMessage>(`/admin/contact-messages/${id}/read`);

  return data;
}

export async function markAllContactMessagesRead(): Promise<void> {
  await apiClient.post("/admin/contact-messages/read-all");
}

// ---- Booking requests -----------------------------------------------------

export async function listBookingRequests(
  params: BookingListParams,
): Promise<Paginated<BookingRequest>> {
  const { data } = await apiClient.get<Paginated<BookingRequest>>("/admin/booking-requests", {
    params,
  });

  return data;
}

export async function fetchBookingUnreadCount(): Promise<number> {
  const { data } = await apiClient.get<{ count: number }>("/admin/booking-requests/unread-count");

  return data.count;
}

export async function markBookingRequestRead(id: number): Promise<BookingRequest> {
  const { data } = await apiClient.post<BookingRequest>(`/admin/booking-requests/${id}/read`);

  return data;
}

export async function markAllBookingRequestsRead(): Promise<void> {
  await apiClient.post("/admin/booking-requests/read-all");
}

export async function updateBookingRequestStatus(
  id: number,
  status: BookingStatus,
): Promise<BookingRequest> {
  const { data } = await apiClient.patch<BookingRequest>(`/admin/booking-requests/${id}/status`, {
    status,
  });

  return data;
}
