export type ServiceLine = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  services_count?: number;
};

export type Service = {
  id: number;
  service_line_id: number;
  service_line?: { id: number; name: string };
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number;
  sort_order: number;
  is_active: boolean;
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

export type ServiceLinePayload = {
  name: string;
  description?: string | null;
  slug?: string | null;
  sort_order?: number;
  is_active?: boolean;
};

export type ServicePayload = {
  service_line_id: number;
  name: string;
  description?: string | null;
  duration_minutes: number;
  price: number;
  sort_order?: number;
  is_active?: boolean;
};
