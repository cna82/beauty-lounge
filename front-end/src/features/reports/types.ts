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
};

export type ExportType = "revenue" | "lines" | "services" | "experts";
export type ExportFormat = "csv" | "xlsx";
