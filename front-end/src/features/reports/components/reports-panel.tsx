"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NativeSelect } from "@/components/native-select";
import { DataTable, type Column } from "@/components/data-table";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { PageHeader } from "@/components/page-header";
import { useServiceLines } from "@/features/services/hooks";
import { formatNumber, formatToman } from "@/lib/format";
import { downloadReport } from "../api";
import {
  useReportExperts,
  useReportLines,
  useReportServices,
  useReportSummary,
  useReportTrend,
} from "../hooks";
import type { ExpertReport, Granularity, LineReport, ServiceReport } from "../types";
import { TrendChart, TrendLegend } from "./trend-chart";

function iso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

const GRANULARITIES: { value: Granularity; label: string }[] = [
  { value: "daily", label: "روزانه" },
  { value: "weekly", label: "هفتگی" },
  { value: "monthly", label: "ماهانه" },
];

function ExportButtons({ onExport }: { onExport: (format: "csv" | "xlsx") => void }) {
  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="sm" onClick={() => onExport("csv")}>
        <FileText className="size-4" />
        CSV
      </Button>
      <Button variant="outline" size="sm" onClick={() => onExport("xlsx")}>
        <FileSpreadsheet className="size-4" />
        Excel
      </Button>
    </div>
  );
}

export function ReportsPanel() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [granularity, setGranularity] = useState<Granularity>("daily");
  const [serviceLineId, setServiceLineId] = useState(0);

  const range = { from: from || undefined, to: to || undefined };
  const { data: summary } = useReportSummary(range);
  const { data: trend, isLoading: trendLoading } = useReportTrend({ ...range, granularity });
  const { data: lines } = useReportLines(range);
  const { data: services } = useReportServices({
    ...range,
    service_line_id: serviceLineId || undefined,
  });
  const { data: experts } = useReportExperts(range);
  const { data: serviceLines } = useServiceLines();

  function setLastWeeks(weeks: number) {
    setTo(iso(new Date()));
    setFrom(iso(new Date(Date.now() - weeks * 7 * 86_400_000)));
    setGranularity("weekly");
  }

  const kpis = [
    { label: "درآمد کل", value: summary ? formatToman(summary.revenue) : "—" },
    { label: "تعداد خدمات", value: summary ? formatNumber(summary.visits) : "—" },
    { label: "مشتریان", value: summary ? formatNumber(summary.customers) : "—" },
    {
      label: "میانگین هر خدمت",
      value: summary ? formatToman(summary.avg_per_visit) : "—",
    },
  ];

  const lineColumns: Column<LineReport>[] = [
    {
      key: "name",
      header: "لاین",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    { key: "customers", header: "تعداد مشتری", render: (row) => formatNumber(row.customers) },
    { key: "visits", header: "تعداد خدمت", render: (row) => formatNumber(row.visits) },
    { key: "revenue", header: "درآمد", render: (row) => formatToman(row.revenue) },
  ];

  const serviceColumns: Column<ServiceReport>[] = [
    {
      key: "name",
      header: "خدمت",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "line",
      header: "لاین",
      render: (row) => <span className="text-muted-foreground">{row.service_line ?? "-"}</span>,
    },
    { key: "visits", header: "تعداد", render: (row) => formatNumber(row.visits) },
    { key: "revenue", header: "درآمد", render: (row) => formatToman(row.revenue) },
  ];

  const expertColumns: Column<ExpertReport>[] = [
    {
      key: "name",
      header: "کارشناس",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    { key: "customers", header: "مشتری", render: (row) => formatNumber(row.customers) },
    { key: "visits", header: "خدمت", render: (row) => formatNumber(row.visits) },
    { key: "revenue", header: "درآمد", render: (row) => formatToman(row.revenue) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="گزارش‌ها"
        description="درآمد، خدمات و عملکرد — با بازهٔ تاریخ و تفکیک لاین"
      />

      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 pt-6">
          <div className="w-44 space-y-2">
            <span className="text-xs text-muted-foreground">از تاریخ</span>
            <JalaliDatePicker value={from} onChange={setFrom} />
          </div>
          <div className="w-44 space-y-2">
            <span className="text-xs text-muted-foreground">تا تاریخ</span>
            <JalaliDatePicker value={to} onChange={setTo} />
          </div>
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            {GRANULARITIES.map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={granularity === item.value ? "default" : "ghost"}
                onClick={() => setGranularity(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => setLastWeeks(8)}>
            <TrendingUp className="size-4" />۸ هفتهٔ اخیر
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-xl font-bold">{kpi.value}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">
            روند {GRANULARITIES.find((item) => item.value === granularity)?.label}
          </CardTitle>
          <ExportButtons onExport={(format) => downloadReport("revenue", format, range)} />
        </CardHeader>
        <CardContent className="space-y-3">
          {trendLoading ? (
            <p className="py-16 text-center text-sm text-muted-foreground">در حال بارگذاری…</p>
          ) : (
            <>
              <TrendChart points={trend ?? []} granularity={granularity} />
              <TrendLegend />
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">گزارش لاین‌ها</CardTitle>
          <ExportButtons onExport={(format) => downloadReport("lines", format, range)} />
        </CardHeader>
        <CardContent>
          <DataTable
            columns={lineColumns}
            rows={lines ?? []}
            rowKey={(row) => row.service_line_id ?? "none"}
            emptyMessage="داده‌ای برای این بازه نیست."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">گزارش خدمات</CardTitle>
          <div className="flex items-center gap-2">
            <NativeSelect
              className="w-44"
              value={serviceLineId}
              onChange={(event) => setServiceLineId(Number(event.target.value))}
            >
              <option value={0}>همهٔ لاین‌ها</option>
              {(serviceLines ?? []).map((line) => (
                <option key={line.id} value={line.id}>
                  {line.name}
                </option>
              ))}
            </NativeSelect>
            <ExportButtons
              onExport={(format) =>
                downloadReport("services", format, {
                  ...range,
                  service_line_id: serviceLineId || undefined,
                })
              }
            />
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={serviceColumns}
            rows={services ?? []}
            rowKey={(row) => row.service_id ?? "none"}
            emptyMessage="داده‌ای برای این بازه نیست."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">گزارش کارشناسان</CardTitle>
          <ExportButtons onExport={(format) => downloadReport("experts", format, range)} />
        </CardHeader>
        <CardContent>
          <DataTable
            columns={expertColumns}
            rows={experts ?? []}
            rowKey={(row) => row.expert_id}
            emptyMessage="داده‌ای برای این بازه نیست."
          />
        </CardContent>
      </Card>
    </div>
  );
}
