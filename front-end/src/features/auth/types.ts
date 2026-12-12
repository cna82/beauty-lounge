export type AuthUser = {
  id: number;
  name: string | null;
  phone: string;
  email: string | null;
  roles: string[];
  permissions: string[];
};

export type Role = "admin" | "expert" | "customer";
