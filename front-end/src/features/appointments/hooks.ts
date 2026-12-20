"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  assignAppointmentOperator,
  cancelAppointment,
  cancelCustomerAppointment,
  completeAppointment,
  createAppointment,
  createCustomerAppointment,
  deleteAppointment,
  getAdminAvailability,
  getAppointment,
  getAppointmentHistory,
  getCustomerAvailability,
  getPublicAvailability,
  listAppointments,
  listCustomerAppointments,
  listPublicServices,
  markAppointmentNoShow,
  createPublicAppointment,
  rescheduleAppointment,
  rescheduleCustomerAppointment,
  updateAppointment,
  type AppointmentListParams,
} from "./api";
import type {
  AppointmentPayload,
  AvailabilityParams,
  CustomerAppointmentPayload,
  PublicAppointmentPayload,
  ReschedulePayload,
} from "./types";

export const appointmentKeys = {
  all: ["appointments"] as const,
  list: (params: AppointmentListParams) => ["appointments", "list", params] as const,
  detail: (id: number) => ["appointments", "detail", id] as const,
  history: (id: number) => ["appointments", "history", id] as const,
  availability: (params: AvailabilityParams) => ["appointments", "availability", params] as const,
  customerList: (params: AppointmentListParams) => ["customer-appointments", params] as const,
  customerAvailability: (params: AvailabilityParams) => ["customer-availability", params] as const,
  publicServices: ["public-services"] as const,
};

export function useAppointments(params: AppointmentListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: appointmentKeys.list(params),
    queryFn: () => listAppointments(params),
    enabled: options?.enabled ?? true,
  });
}

export function useAppointment(id: number, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: appointmentKeys.detail(id),
    queryFn: () => getAppointment(id),
    enabled: options?.enabled ?? id > 0,
  });
}

export function useAppointmentHistory(id: number, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: appointmentKeys.history(id),
    queryFn: () => getAppointmentHistory(id),
    enabled: options?.enabled ?? id > 0,
  });
}

export function useAdminAvailability(params: AvailabilityParams, options?: { enabled?: boolean }) {
  const ready =
    params.service_line_id > 0 && params.appointment_date !== "" && params.service_ids.length > 0;

  return useQuery({
    queryKey: appointmentKeys.availability(params),
    queryFn: () => getAdminAvailability(params),
    enabled: ready && (options?.enabled ?? true),
    staleTime: 0,
  });
}

export function usePublicAvailability(params: AvailabilityParams, options?: { enabled?: boolean }) {
  const ready =
    params.service_line_id > 0 && params.appointment_date !== "" && params.service_ids.length > 0;

  return useQuery({
    queryKey: [...appointmentKeys.availability(params), "public"] as const,
    queryFn: () => getPublicAvailability(params),
    enabled: ready && (options?.enabled ?? true),
    staleTime: 0,
  });
}

export function usePublicServices() {
  return useQuery({
    queryKey: appointmentKeys.publicServices,
    queryFn: listPublicServices,
    staleTime: 60_000,
  });
}

function invalidateAppointments(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
  queryClient.invalidateQueries({ queryKey: ["customers"] });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AppointmentPayload) => createAppointment(payload),
    onSuccess: () => {
      toast.success("نوبت جدید ثبت شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<AppointmentPayload> }) =>
      updateAppointment(id, payload),
    onSuccess: () => {
      toast.success("نوبت با موفقیت ویرایش شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteAppointment(id),
    onSuccess: () => {
      toast.success("نوبت حذف شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string | null }) =>
      cancelAppointment(id, reason),
    onSuccess: () => {
      toast.success("نوبت لغو شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useRescheduleAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ReschedulePayload }) =>
      rescheduleAppointment(id, payload),
    onSuccess: () => {
      toast.success("نوبت جابه‌جا شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => completeAppointment(id),
    onSuccess: () => {
      toast.success("نوبت تکمیل شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useMarkAppointmentNoShow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => markAppointmentNoShow(id),
    onSuccess: () => {
      toast.success("عدم حضور ثبت شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAssignAppointmentOperator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, operatorId }: { id: number; operatorId: number | null }) =>
      assignAppointmentOperator(id, operatorId),
    onSuccess: () => {
      toast.success("اپراتور نوبت ثبت شد.");
      invalidateAppointments(queryClient);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useCreatePublicAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PublicAppointmentPayload) => createPublicAppointment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
  });
}

export function useCustomerAppointments(params: AppointmentListParams = {}) {
  return useQuery({
    queryKey: appointmentKeys.customerList(params),
    queryFn: () => listCustomerAppointments(params),
  });
}

export function useCustomerAvailability(
  params: AvailabilityParams,
  options?: { enabled?: boolean },
) {
  const ready =
    params.service_line_id > 0 && params.appointment_date !== "" && params.service_ids.length > 0;

  return useQuery({
    queryKey: appointmentKeys.customerAvailability(params),
    queryFn: () => getCustomerAvailability(params),
    enabled: ready && (options?.enabled ?? true),
    staleTime: 0,
  });
}

export function useCreateCustomerAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CustomerAppointmentPayload) => createCustomerAppointment(payload),
    onSuccess: () => {
      toast.success("نوبت شما ثبت شد.");
      queryClient.invalidateQueries({ queryKey: ["customer-appointments"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useCancelCustomerAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string | null }) =>
      cancelCustomerAppointment(id, reason),
    onSuccess: () => {
      toast.success("نوبت شما لغو شد.");
      queryClient.invalidateQueries({ queryKey: ["customer-appointments"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useRescheduleCustomerAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ReschedulePayload }) =>
      rescheduleCustomerAppointment(id, payload),
    onSuccess: () => {
      toast.success("نوبت شما جابه‌جا شد.");
      queryClient.invalidateQueries({ queryKey: ["customer-appointments"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
