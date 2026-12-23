export type ContactMessage = {
  id: number;
  name: string;
  phone: string;
  subject: string;
  message: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string | null;
  created_at_jalali: string | null;
};

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type BookingRequest = {
  id: number;
  service: string | null;
  service_name: string | null;
  name: string;
  phone: string;
  preferred_date: string | null;
  preferred_date_jalali: string | null;
  preferred_time: string | null;
  notes: string | null;
  status: BookingStatus;
  is_read: boolean;
  read_at: string | null;
  created_at: string | null;
  created_at_jalali: string | null;
};

export type InboxFilter = "all" | "unread" | "read";

export type InboxListParams = {
  page?: number;
  per_page?: number;
  filter?: InboxFilter;
  search?: string;
};

export type BookingListParams = InboxListParams & {
  status?: BookingStatus | "all";
};

export type Paginated<T> = {
  data: T[];
  links?: unknown;
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};
