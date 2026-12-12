import { apiClient } from "@/lib/api-client";
import type {
  ExpertReport,
  ExportFormat,
  ExportType,
  Granularity,
  LineReport,
  RangeParams,
  ReportSummary,
  ServiceReport,
  TrendPoint,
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

export async function getExperts(params: RangeParams): Promise<ExpertReport[]> {
  const { data } = await apiClient.get<{ experts: ExpertReport[] }>("/admin/reports/experts", {
    params,
  });

  return data.experts;
}

export function reportExportUrl(
  type: ExportType,
  format: ExportFormat,
  params: RangeParams & { service_line_id?: number },
): string {
  const query = new URLSearchParams();
  query.set("type", type);
  query.set("format", format);
  if (params.from) query.set("from", params.from);
  if (params.to) query.set("to", params.to);
  if (params.service_line_id) query.set("service_line_id", String(params.service_line_id));

  return `${API_BASE}/admin/reports/export?${query.toString()}`;
}

export function downloadReport(
  type: ExportType,
  format: ExportFormat,
  params: RangeParams & { service_line_id?: number },
): void {
  const anchor = document.createElement("a");
  anchor.href = reportExportUrl(type, format, params);
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
