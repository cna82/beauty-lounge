import { apiClient } from "@/lib/api-client";
import type {
  ExpertReport,
  ExpertReportParams,
  ExportFormat,
  ExportType,
  Granularity,
  LineReport,
  RangeParams,
  ReportSummary,
  ServiceReport,
  TrendPoint,
  VisitLedger,
  VisitLedgerParams,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

export async function getSummary(params: RangeParams): Promise<ReportSummary> {
  const { data } = await apiClient.get<ReportSummary>("/admin/reports/summary", { params });

  return data;
}

export async function getTrend(
  params: RangeParams & { granularity: Granularity },
): Promise<TrendPoint[]> {
  const { data } = await apiClient.get<{ points: TrendPoint[] }>("/admin/reports/trend", {
    params,
  });

  return data.points;
}

export async function getLines(params: RangeParams): Promise<LineReport[]> {
  const { data } = await apiClient.get<{ lines: LineReport[] }>("/admin/reports/lines", { params });

  return data.lines;
}

export async function getServices(
  params: RangeParams & { service_line_id?: number },
): Promise<ServiceReport[]> {
  const { data } = await apiClient.get<{ services: ServiceReport[] }>("/admin/reports/services", {
    params,
  });

  return data.services;
}

export async function getExperts(params: ExpertReportParams): Promise<ExpertReport[]> {
  const { data } = await apiClient.get<{ experts: ExpertReport[] }>("/admin/reports/experts", {
    params,
  });

  return data.experts;
}

/** Per-visit ledger with the material cost entered for every visit. */
export async function getVisitLedger(params: VisitLedgerParams): Promise<VisitLedger> {
  const { data } = await apiClient.get<VisitLedger>("/admin/reports/visits", { params });

  return data;
}

export function reportExportUrl(
  type: ExportType,
  format: ExportFormat,
  params: Record<string, string | number | undefined>,
): string {
  const query = new URLSearchParams();
  query.set("type", type);
  query.set("format", format);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "" && value !== null) query.set(key, String(value));
  }

  return `${API_BASE}/admin/reports/export?${query.toString()}`;
}

export function downloadReport(
  type: ExportType,
  format: ExportFormat,
  params: Record<string, string | number | undefined>,
): void {
  const anchor = document.createElement("a");
  anchor.href = reportExportUrl(type, format, params);
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
