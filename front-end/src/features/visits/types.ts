export type Visit = {
  id: number;
  customer_id: number;
  customer: { id: number; file_number: number; full_name: string } | null;
  expert_id: number | null;
  expert: { id: number; name: string | null } | null;
  service_id: number | null;
  service: { id: number; name: string } | null;
  service_line: { id: number; name: string } | null;
  price: number;
  performed_at: string;
  notes: string | null;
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

export type VisitPayload = {
  customer_id: number;
  service_id: number;
  expert_id?: number | null;
  price?: number;
  performed_at: string;
  notes?: string | null;
};

export type ExpertOption = {
  id: number;
  name: string | null;
  phone: string;
};
