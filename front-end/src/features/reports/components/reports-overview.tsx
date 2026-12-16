"use client";

import { useState } from "react";
import {
  Boxes,
  CalendarRange,
  Coins,
  FileSpreadsheet,
  FileText,
  PiggyBank,
  Receipt,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented";
import { DataTable, type Column } from "@/components/data-table";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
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
import { LazyLinesDonut } from "./lines-donut-lazy";
import { LazyTrendChart } from "./trend-chart-lazy";
import { TrendLegend } from "./trend-legend";

const GRANULARITIES: { value: Granularity; label: string }[] = [
  { value: "daily", label: "روزانه" },
  { value: "weekly", label: "هفتگی" },
  { value: "monthly", label: "ماهانه" },
];

function ExportButtons({ onExport }: { onExport: (format: "csv" | "xlsx") => void }) {
  return (
    <div className="flex items-center gap-1.5">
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

export function ReportsOverview() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [granularity, setGranularity] = useState<Granularity>("daily");
  const [serviceLineId, setServiceLineId] = useState(0);

  const range = { from: from || undefined, to: to || undefined };
  const { data: summary, isLoading: summaryLoading } = useReportSummary(range);
  const { data: trend, isLoading: trendLoading } = useReportTrend({ ...range, granularity });
  const { data: lines, isLoading: linesLoading } = useReportLines(range);
  const { data: services, isLoading: servicesLoading } = useReportServices({
    ...range,
    service_line_id: serviceLineId || undefined,
  });
  const { data: experts, isLoading: expertsLoading } = useReportExperts(range);
  const { data: serviceLines } = useServiceLines();

  const hasFilters = Boolean(from || to);
  const lineTotals = (lines ?? []).reduce(
    (acc, line) => ({
      revenue: acc.revenue + line.revenue,
      material_cost: acc.material_cost + line.material_cost,
      profit: acc.profit + line.profit,
      visits: acc.visits + line.visits,
      customers: acc.customers + line.customers,
      linked_customers: acc.linked_customers + line.linked_customers,
    }),
    { revenue: 0, material_cost: 0, profit: 0, visits: 0, customers: 0, linked_customers: 0 },
  );
  const linesWithRevenue = (lines ?? []).filter((line) => line.revenue > 0);
  const shares = linesWithRevenue.map((line) => ({
    name: line.name,
    revenue: line.revenue,
    share: lineTotals.revenue > 0 ? Math.round((line.revenue / lineTotals.revenue) * 100) : 0,
  }));

  const lineColumns: Column<LineReport>[] = [
    {
      key: "name",
      header: "لاین",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "customers",
      header: "مشتری",
      render: (row) => <span className="tabular">{formatNumber(row.customers)}</span>,
    },
    {
      key: "linked_customers",
      header: "پرونده در لاین",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">{formatNumber(row.linked_customers)}</span>
      ),
    },
    {
      key: "visits",
      header: "خدمت",
      render: (row) => <span className="tabular">{formatNumber(row.visits)}</span>,
    },
    {
      key: "revenue",
      header: "درآمد",
      render: (row) => <span className="font-medium tabular">{formatToman(row.revenue)}</span>,
    },
    {
      key: "material_cost",
      header: "هزینهٔ مصرفی",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">{formatToman(row.material_cost)}</span>
      ),
    },
    {
      key: "profit",
      header: "سود",
      render: (row) => (
        <span className="font-medium text-primary tabular">{formatToman(row.profit)}</span>
      ),
    },
  ];

  const serviceColumns: Column<ServiceReport>[] = [
    {
      key: "name",
      header: "خدمت",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "line",
      header: "لاین",
      render: (row) => <Badge variant="muted">{row.service_line ?? "—"}</Badge>,
    },
    {
      key: "visits",
      header: "تعداد",
      render: (row) => <span className="tabular">{formatNumber(row.visits)}</span>,
    },
    {
      key: "revenue",
      header: "درآمد",
      render: (row) => <span className="font-medium tabular">{formatToman(row.revenue)}</span>,
    },
    {
      key: "material_cost",
      header: "هزینهٔ مصرفی",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">{formatToman(row.material_cost)}</span>
      ),
    },
    {
      key: "profit",
      header: "سود",
      render: (row) => (
        <span className="font-medium text-primary tabular">{formatToman(row.profit)}</span>
      ),
    },
  ];

  const expertColumns: Column<ExpertReport>[] = [
    {
      key: "name",
      header: "کارشناس",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "customers",
      header: "مشتری",
      render: (row) => <span className="tabular">{formatNumber(row.customers)}</span>,
    },
    {
      key: "new_customers",
      header: "مشتری جدید",
      render: (row) => <span className="tabular">{formatNumber(row.new_customers)}</span>,
    },
    {
      key: "visits",
      header: "خدمت",
      render: (row) => <span className="tabular">{formatNumber(row.visits)}</span>,
    },
    {
      key: "revenue",
      header: "درآمد",
      render: (row) => <span className="font-medium tabular">{formatToman(row.revenue)}</span>,
    },
    {
      key: "material_cost",
      header: "هزینهٔ مصرفی",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">{formatToman(row.material_cost)}</span>
      ),
    },
    {
      key: "profit",
      header: "سود",
      render: (row) => (
        <span className="font-medium text-primary tabular">{formatToman(row.profit)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <Card className="overflow-visible">
        <CardContent className="flex flex-wrap items-end gap-3 pt-5">
          <div className="w-44 space-y-1.5">
            <span className="text-caption text-muted-foreground">از تاریخ</span>
            <JalaliDatePicker value={from} onChange={setFrom} />
          </div>
          <div className="w-44 space-y-1.5">
            <span className="text-caption text-muted-foreground">تا تاریخ</span>
            <JalaliDatePicker value={to} onChange={setTo} />
          </div>
          <SegmentedControl
            ariaLabel="تفکیک زمانی"
            value={granularity}
            onValueChange={setGranularity}
            options={GRANULARITIES}
          />
          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => {
                setFrom("");
                setTo("");
              }}
            >
              <X className="size-4" />
              پاک کردن بازه
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryLoading || !summary ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-xl" />
          ))
        ) : (
          <>
            <StatCard label="درآمد کل" value={formatToman(summary.revenue)} icon={Coins} emphasis />
            <StatCard
              label="هزینهٔ مصرفی کل"
              value={formatToman(summary.material_cost)}
              icon={Boxes}
              hint={`میانگین هر خدمت ${formatToman(summary.avg_material_cost)}`}
            />
            <StatCard
              label="سود خالص"
              value={formatToman(summary.profit)}
              icon={PiggyBank}
              tone="success"
              hint="درآمد منهای هزینهٔ مواد"
            />
            <StatCard
              label="تعداد خدمات"
              value={formatNumber(summary.visits)}
              icon={Receipt}
              tone="info"
              hint={`میانگین ${formatToman(summary.avg_per_visit)}`}
            />
            <StatCard
              label="مشتریان"
              value={formatNumber(summary.customers)}
              icon={Users}
              tone="gold"
              hint={`${formatNumber(summary.new_customers)} مشتری جدید`}
            />
            <StatCard
              label="میانگین هر خدمت"
              value={formatToman(summary.avg_per_visit)}
              icon={CalendarRange}
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>
            روند {GRANULARITIES.find((item) => item.value === granularity)?.label}
          </CardTitle>
          <ExportButtons onExport={(format) => downloadReport("revenue", format, range)} />
        </CardHeader>
        <CardContent className="space-y-3">
          {trendLoading ? (
            <Skeleton className="h-72 w-full rounded-xl" />
          ) : (
            <>
              <LazyTrendChart points={trend ?? []} granularity={granularity} />
              <TrendLegend />
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>سهم درآمد لاین‌ها</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <LazyLinesDonut lines={lines ?? []} />
            {shares.length ? (
              <ul className="space-y-2.5">
                {shares.map((item, index) => (
                  <li key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-caption">
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="size-2.5 rounded-full"
                          style={{ background: `var(--chart-${(index % 6) + 1})` }}
                        />
                        {item.name}
                      </span>
                      <span className="text-muted-foreground tabular">
                        {formatToman(item.revenue)} · {formatNumber(item.share)}٪
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.share}%`,
                          background: `var(--chart-${(index % 6) + 1})`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>گزارش لاین‌ها</CardTitle>
            <ExportButtons onExport={(format) => downloadReport("lines", format, range)} />
          </CardHeader>
          <CardContent className="space-y-3">
            {!linesLoading && (lines?.length ?? 0) > 0 ? (
              <div className="flex flex-wrap gap-2 text-caption">
                <Badge variant="muted">درآمد: {formatToman(lineTotals.revenue)}</Badge>
                <Badge variant="muted">هزینهٔ مصرفی: {formatToman(lineTotals.material_cost)}</Badge>
                <Badge variant="muted">سود: {formatToman(lineTotals.profit)}</Badge>
                <Badge variant="muted">خدمات: {formatNumber(lineTotals.visits)}</Badge>
                <Badge variant="muted">
                  مشتریان: {formatNumber(lineTotals.customers)} (پرونده‌های لاین:{" "}
                  {formatNumber(lineTotals.linked_customers)})
                </Badge>
              </div>
            ) : null}
            <DataTable
              columns={lineColumns}
              rows={lines ?? []}
              loading={linesLoading}
              rowKey={(row) => row.service_line_id ?? "none"}
              stickyHeader={false}
              emptyMessage="داده‌ای برای این بازه نیست."
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>گزارش خدمات</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <NativeSelect
              className="w-44"
              aria-label="فیلتر لاین"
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
            loading={servicesLoading}
            rowKey={(row) => row.service_id ?? "none"}
            stickyHeader={false}
            emptyMessage="داده‌ای برای این بازه نیست."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>گزارش کارشناسان</CardTitle>
          <ExportButtons onExport={(format) => downloadReport("experts", format, range)} />
        </CardHeader>
        <CardContent>
          <DataTable
            columns={expertColumns}
            rows={experts ?? []}
            loading={expertsLoading}
            rowKey={(row) => row.expert_id}
            stickyHeader={false}
            emptyMessage="داده‌ای برای این بازه نیست."
          />
        </CardContent>
      </Card>
    </div>
  );
}
