export type User = {
  id: number;
  name: string | null;
  phone: string;
  email: string | null;
  roles: string[];
  created_at?: string;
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

export type UserPayload = {
  name: string;
  phone: string;
  email: string | null;
  role: string;
};

const ROLE_LABELS: Record<string, string> = {
  admin: "مدیر",
  expert: "کارشناس",
  customer: "مشتری",
};

export function roleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role;
}
