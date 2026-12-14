import type { UploadedFile } from "@/lib/uploads";

export type PersonnelType = "secretary" | "operator" | "doctor" | "facial" | "slimming";

export type PersonnelPhone = {
  id?: number;
  phone: string;
  label?: string | null;
  is_primary?: boolean;
};

export type PersonnelGuarantor = {
  id?: number;
  first_name: string;
  last_name: string;
  full_name?: string;
  national_id: string | null;
  address: string | null;
  birth_date: string | null;
  image: UploadedFile | null;
  phones: PersonnelPhone[];
};

export type PersonnelSalary = {
  base_salary: number;
  overtime_hours: number;
  overtime_rate: number;
  full_shifts: number;
  commission: number;
  bonus: number;
  deduction: number;
  overtime_pay: number;
  full_shift_pay: number;
  total_salary: number;
};

export type Personnel = {
  id: number;
  type: PersonnelType;
  type_label: string;
  first_name: string;
  last_name: string;
  full_name: string;
  national_id: string;
  address: string | null;
  birth_date: string | null;
  start_date: string | null;
  end_date: string | null;
  safte_file: UploadedFile | null;
  happy_customers: number | null;
  unhappy_customers: number | null;
  customers_total: number | null;
  referral_count: number | null;
  salary: PersonnelSalary;
  guarantor: PersonnelGuarantor | null;
  phones: PersonnelPhone[];
  created_at?: string;
};

export type PersonnelPayload = {
  type: PersonnelType;
  first_name: string;
  last_name: string;
  national_id: string;
  address?: string | null;
  birth_date?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  safte_file_id?: number | null;
  happy_customers?: number | null;
  unhappy_customers?: number | null;
  referral_count?: number | null;
  base_salary?: number;
  overtime_hours?: number;
  overtime_rate?: number;
  full_shifts?: number;
  commission?: number;
  bonus?: number;
  deduction?: number;
  phones: { phone: string; label?: string | null; is_primary?: boolean }[];
  guarantor?: {
    first_name: string;
    last_name: string;
    national_id?: string | null;
    address?: string | null;
    birth_date?: string | null;
    image_file_id?: number | null;
    phones: { phone: string; label?: string | null; is_primary?: boolean }[];
  } | null;
};

export type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};

export type PersonnelListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  type?: PersonnelType;
  sort_by?: "type" | "name" | "start_date" | "end_date" | "created_at";
  sort_dir?: "asc" | "desc";
};
