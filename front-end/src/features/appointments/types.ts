export type AppointmentService = {
  id: number;
  name: string;
  price: number;
  duration_minutes: number;
};

export type AppointmentStatus = "booked" | "completed" | "cancelled" | "no_show";

export type BookingSource = "customer" | "admin";

export type AppointmentHistoryEntry = {
  id: number;
  appointment_id: number;
  action: string;
  action_label: string | null;
  actor_user_id: number | null;
  actor: { id: number; name: string | null } | null;
  old_date: string | null;
  old_start_time: string | null;
  old_end_time: string | null;
  new_date: string | null;
  new_start_time: string | null;
  new_end_time: string | null;
  reason: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string | null;
};

export type Appointment = {
  id: number;
  customer_id: number;
  customer: { id: number; file_number: number; full_name: string } | null;
  service_line_id: number | null;
  service_line: { id: number; name: string; slug?: string } | null;
  operator_id: number | null;
  operator: { id: number; full_name: string } | null;
  service_ids: number[];
  services: AppointmentService[];
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  status_label: string | null;
  booking_source: BookingSource;
  booking_source_label: string | null;
  created_by_id: number | null;
  cancelled_by_id: number | null;
  cancel_reason: string | null;
  cancelled_at: string | null;
  completed_at: string | null;
  reminder_sent_at: string | null;
  completion_nudge_sent_at: string | null;
  hidden_from_admin_list: boolean;
  total_amount: number;
  deposit_amount: number;
  deposit_date: string | null;
  apply_deposit: boolean;
  /** Set when an unapplied deposit was consumed by a later appointment. */
  deposit_consumed_by_id: number | null;
  payable_amount: number;
  notes: string | null;
  history?: AppointmentHistoryEntry[];
  created_at?: string;
  updated_at?: string;
};

export type AppointmentPayload = {
  customer_id?: number;
  service_line_id?: number | null;
  operator_id?: number | null;
  service_ids: number[];
  appointment_date: string;
  start_time: string;
  total_amount?: number;
  deposit_amount?: number;
  deposit_date?: string | null;
  apply_deposit?: boolean;
  use_existing_deposit?: boolean;
  notes?: string | null;
};

export type AvailabilitySlot = {
  start_time: string;
  end_time: string;
};

export type AvailabilityResult = {
  available: boolean;
  reason: string | null;
  reason_label: string | null;
  service_line_id: number;
  appointment_date: string;
  duration_minutes: number;
  total_amount: number | null;
  slots: AvailabilitySlot[];
};

export type AvailabilityParams = {
  service_line_id: number;
  appointment_date: string;
  service_ids: number[];
  operator_id?: number | null;
  exclude_appointment_id?: number;
};

export type ReschedulePayload = {
  appointment_date: string;
  start_time: string;
  operator_id?: number | null;
  reason?: string | null;
};

export type PublicService = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  price: number;
  service_line: {
    id: number;
    slug: string;
    title: string;
  };
};

export type PublicAppointmentPayload = {
  service_line_id?: number | null;
  service_ids: number[];
  appointment_date: string;
  start_time: string;
  name: string;
  phone: string;
  notes?: string | null;
  consent: boolean;
  website?: string;
};

export type CustomerAppointmentPayload = {
  service_line_id?: number | null;
  service_ids: number[];
  appointment_date: string;
  start_time: string;
  notes?: string | null;
  first_name?: string | null;
  last_name?: string | null;
};

export type Paginated<T> = {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};
