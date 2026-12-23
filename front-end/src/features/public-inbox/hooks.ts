"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  fetchBookingUnreadCount,
  fetchContactUnreadCount,
  listBookingRequests,
  listContactMessages,
  markAllBookingRequestsRead,
  markAllContactMessagesRead,
  markBookingRequestRead,
  markContactMessageRead,
  updateBookingRequestStatus,
} from "./api";
import type { BookingListParams, BookingStatus, InboxListParams } from "./types";

export const inboxKeys = {
  contacts: (params: InboxListParams) => ["inbox", "contacts", params] as const,
  contactsUnread: ["inbox", "contacts", "unread"] as const,
  bookings: (params: BookingListParams) => ["inbox", "bookings", params] as const,
  bookingsUnread: ["inbox", "bookings", "unread"] as const,
};

const POLL_INTERVAL = 60_000;

// ---- Contact messages -----------------------------------------------------

export function useContactMessages(params: InboxListParams) {
  return useQuery({
    queryKey: inboxKeys.contacts(params),
    queryFn: () => listContactMessages(params),
    refetchInterval: POLL_INTERVAL,
  });
}

export function useContactUnreadCount() {
  return useQuery({
    queryKey: inboxKeys.contactsUnread,
    queryFn: fetchContactUnreadCount,
    refetchInterval: POLL_INTERVAL,
    staleTime: 30_000,
  });
}

export function useMarkContactMessageRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => markContactMessageRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inbox", "contacts"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useMarkAllContactMessagesRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllContactMessagesRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inbox", "contacts"] });
      toast.success("همه‌ی پیام‌ها خوانده‌شده شدند.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

// ---- Booking requests -----------------------------------------------------

export function useBookingRequests(params: BookingListParams) {
  return useQuery({
    queryKey: inboxKeys.bookings(params),
    queryFn: () => listBookingRequests(params),
    refetchInterval: POLL_INTERVAL,
  });
}

export function useBookingUnreadCount() {
  return useQuery({
    queryKey: inboxKeys.bookingsUnread,
    queryFn: fetchBookingUnreadCount,
    refetchInterval: POLL_INTERVAL,
    staleTime: 30_000,
  });
}

export function useMarkBookingRequestRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => markBookingRequestRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inbox", "bookings"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useMarkAllBookingRequestsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllBookingRequestsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inbox", "bookings"] });
      toast.success("همه‌ی درخواست‌ها خوانده‌شده شدند.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateBookingRequestStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: BookingStatus }) =>
      updateBookingRequestStatus(id, status),
    onSuccess: (_data, _variables) => {
      queryClient.invalidateQueries({ queryKey: ["inbox", "bookings"] });
      toast.success("وضعیت درخواست به‌روزرسانی شد.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
