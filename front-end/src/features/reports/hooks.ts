"use client";

import { useQuery } from "@tanstack/react-query";
import { getExperts, getLines, getServices, getSummary, getTrend } from "./api";
import type { Granularity, RangeParams } from "./types";

export const reportKeys = {
  summary: (params: RangeParams) => ["reports", "summary", params] as const,
  trend: (params: RangeParams & { granularity: Granularity }) =>
    ["reports", "trend", params] as const,
  lines: (params: RangeParams) => ["reports", "lines", params] as const,
  services: (params: RangeParams & { service_line_id?: number }) =>
    ["reports", "services", params] as const,
  experts: (params: RangeParams) => ["reports", "experts", params] as const,
};

export function useReportSummary(params: RangeParams) {
  return useQuery({ queryKey: reportKeys.summary(params), queryFn: () => getSummary(params) });
}

export function useReportTrend(params: RangeParams & { granularity: Granularity }) {
  return useQuery({ queryKey: reportKeys.trend(params), queryFn: () => getTrend(params) });
}

export function useReportLines(params: RangeParams) {
  return useQuery({ queryKey: reportKeys.lines(params), queryFn: () => getLines(params) });
}

export function useReportServices(params: RangeParams & { service_line_id?: number }) {
  return useQuery({ queryKey: reportKeys.services(params), queryFn: () => getServices(params) });
}

export function useReportExperts(params: RangeParams) {
  return useQuery({ queryKey: reportKeys.experts(params), queryFn: () => getExperts(params) });
}
