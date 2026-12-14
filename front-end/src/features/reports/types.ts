export type Granularity = "daily" | "weekly" | "monthly";

export type RangeParams = {
  from?: string;
  to?: string;
};

export type ReportSummary = {
  from: string;
  to: string;
  revenue: number;
  visits: number;
  customers: number;
  new_customers: number;
  avg_per_visit: number;
};

export type TrendPoint = {
  period: string;
  revenue: number;
  visits: number;
};

export type LineReport = {
  service_line_id: number | null;
  name: string;
  revenue: number;
  visits: number;
  customers: number;
};

export type ServiceReport = {
  service_id: number | null;
  name: string;
  service_line: string | null;
  revenue: number;
  visits: number;
};

export type ExpertReport = {
  expert_id: number;
  name: string;
  revenue: number;
  visits: number;
  customers: number;
  new_customers: number;
};

export type ExpertReportParams = RangeParams & {
  service_line_id?: number;
  service_id?: number;
};

export type CustomerReportRow = {
  id: number;
  customer: { id: number; full_name: string; file_number: number };
  service: { id: number; name: string } | null;
  service_line: { id: number; name: string } | null;
  expert: { id: number; name: string } | null;
  price: number;
  performed_at: string;
};

export type CustomerReportParams = RangeParams & {
  page?: number;
  per_page?: number;
  service_line_id?: number;
  service_id?: number;
  expert_id?: number;
  min_price?: number;
  max_price?: number;
  search?: string;
};

export type CustomerReport = {
  data: CustomerReportRow[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  links: { first: string | null; last: string | null; prev: string | null; next: string | null };
  summary: { revenue: number; visits: number; customers: number; from: string; to: string };
};

export type ExportType = "revenue" | "lines" | "services" | "experts" | "customers";
export type ExportFormat = "csv" | "xlsx";
