import { apiClient } from "@/lib/api-client";
import type {
  Appointment,
  AppointmentHistoryEntry,
  AppointmentPayload,
  AppointmentStatus,
  AvailabilityParams,
  AvailabilityResult,
  BookingSource,
  CustomerAppointmentPayload,
  Paginated,
  PublicAppointmentPayload,
  PublicService,
  ReschedulePayload,
} from "./types";

export type AppointmentListParams = {
  page?: number;
  per_page?: number;
  customer_id?: number;
  service_line_id?: number;
  operator_id?: number;
  status?: AppointmentStatus;
  booking_source?: BookingSource;
  search?: string;
  from?: string;
  to?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

function buildAvailabilityQuery(params: AvailabilityParams): string {
  const search = new URLSearchParams();
  search.set("service_line_id", String(params.service_line_id));
  search.set("appointment_date", params.appointment_date);

  for (const serviceId of params.service_ids) {
    search.append("service_ids[]", String(serviceId));
  }

  if (params.operator_id) {
    search.set("operator_id", String(params.operator_id));
  }
  if (params.exclude_appointment_id) {
    search.set("exclude_appointment_id", String(params.exclude_appointment_id));
  }

  return search.toString();
}

export async function listAppointments(
  params: AppointmentListParams,
): Promise<Paginated<Appointment>> {
  const { data } = await apiClient.get<Paginated<Appointment>>("/admin/appointments", { params });

  return data;
}

export async function getAppointment(id: number): Promise<Appointment> {
  const { data } = await apiClient.get<Appointment>(`/admin/appointments/${id}`);

  return data;
}

export async function getAppointmentHistory(id: number): Promise<AppointmentHistoryEntry[]> {
  const { data } = await apiClient.get<AppointmentHistoryEntry[]>(
    `/admin/appointments/${id}/history`,
  );

  return data;
}

export async function createAppointment(payload: AppointmentPayload): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>("/admin/appointments", payload);

  return data;
}

export async function updateAppointment(
  id: number,
  payload: Partial<AppointmentPayload>,
): Promise<Appointment> {
  const { data } = await apiClient.patch<Appointment>(`/admin/appointments/${id}`, payload);

  return data;
}

export async function deleteAppointment(id: number): Promise<void> {
  await apiClient.delete(`/admin/appointments/${id}`);
}

export async function getAdminAvailability(
  params: AvailabilityParams,
): Promise<AvailabilityResult> {
  const { data } = await apiClient.get<AvailabilityResult>(
    `/admin/availability?${buildAvailabilityQuery(params)}`,
  );

  return data;
}

export async function cancelAppointment(id: number, reason?: string | null): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(`/admin/appointments/${id}/cancel`, {
    reason: reason || null,
  });

  return data;
}

export async function rescheduleAppointment(
  id: number,
  payload: ReschedulePayload,
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(
    `/admin/appointments/${id}/reschedule`,
    payload,
  );

  return data;
}

export async function completeAppointment(id: number): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(`/admin/appointments/${id}/complete`);

  return data;
}

export async function markAppointmentNoShow(id: number): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(`/admin/appointments/${id}/no-show`);

  return data;
}

export async function assignAppointmentOperator(
  id: number,
  operatorId: number | null,
): Promise<Appointment> {
  const { data } = await apiClient.patch<Appointment>(`/admin/appointments/${id}/operator`, {
    operator_id: operatorId,
  });

  return data;
}

export async function listPublicServices(): Promise<PublicService[]> {
  const { data } = await apiClient.get<PublicService[]>("/public/services");

  return data;
}

export async function getPublicAvailability(
  params: AvailabilityParams,
): Promise<AvailabilityResult> {
  const { data } = await apiClient.get<AvailabilityResult>(
    `/public/availability?${buildAvailabilityQuery(params)}`,
  );

  return data;
}

export async function createPublicAppointment(
  payload: PublicAppointmentPayload,
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>("/public/appointments", payload);

  return data;
}

export async function listCustomerAppointments(
  params: AppointmentListParams = {},
): Promise<Paginated<Appointment>> {
  const { data } = await apiClient.get<Paginated<Appointment>>("/customer/appointments", {
    params,
  });

  return data;
}

export async function getCustomerAvailability(
  params: AvailabilityParams,
): Promise<AvailabilityResult> {
  const { data } = await apiClient.get<AvailabilityResult>(
    `/customer/availability?${buildAvailabilityQuery(params)}`,
  );

  return data;
}

export async function createCustomerAppointment(
  payload: CustomerAppointmentPayload,
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>("/customer/appointments", payload);

  return data;
}

export async function cancelCustomerAppointment(
  id: number,
  reason?: string | null,
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(`/customer/appointments/${id}/cancel`, {
    reason: reason || null,
  });

  return data;
}

export async function rescheduleCustomerAppointment(
  id: number,
  payload: ReschedulePayload,
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(
    `/customer/appointments/${id}/reschedule`,
    payload,
  );

  return data;
}
