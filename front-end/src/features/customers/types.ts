export type CustomerPhone = {
  id?: number;
  phone: string;
  label?: string | null;
  is_primary?: boolean;
};

export type ServiceLineRef = { id: number; name: string };

export type Customer = {
  id: number;
  file_number: number;
  first_name: string;
  last_name: string;
  full_name: string;
  national_id: string | null;
  father_name: string | null;
  address: string | null;
  birth_date: string | null;
  /** A customer may be shared between service lines; the file number is unique. */
  service_line_ids: number[];
  service_lines: ServiceLineRef[];
  referrer: string | null;
  notes: string | null;
  phones: CustomerPhone[];
  created_at?: string;
};

import type { AppointmentPayload } from "@/features/appointments/types";

export type CustomerPayload = {
  file_number: number;
  first_name: string;
  last_name: string;
  national_id?: string | null;
  father_name?: string | null;
  address?: string | null;
  birth_date?: string | null;
  service_line_ids: number[];
  referrer?: string | null;
  notes?: string | null;
  phones: { phone: string; label?: string | null; is_primary?: boolean }[];
  appointment?: Omit<AppointmentPayload, "customer_id">;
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
