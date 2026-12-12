"use client";

import { CalendarCheck, Coins, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/data-table";
import { FullPageLoader } from "@/components/full-page-loader";
import { useMe } from "@/features/auth/hooks";
import { LazyTrendChart } from "@/features/reports/components/trend-chart-lazy";
import { TrendLegend } from "@/features/reports/components/trend-legend";
import { formatJalaliDateTime, formatNumber, formatToman } from "@/lib/format";
import { useDashboard } from "../hooks";
import type { DashboardRecentVisit } from "../types";

export function DashboardView() {
  const { data: user } = useMe();
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) return <FullPageLoader />;
  if (isError || !data) {
    return <p className="text-sm text-destructive">دریافت اطلاعات داشبورد ناموفق بود.</p>;
  }

  const kpis = [
    {
      label: "درآمد امروز",
      value: formatToman(data.today.revenue),
      icon: Coins,
    },
    {
      label: "خدمات امروز",
      value: formatNumber(data.today.visits),
      icon: CalendarCheck,
    },
    {
      label: "درآمد این ماه",
      value: formatToman(data.month.revenue),
      icon: TrendingUp,
    },
    {
      label: "کل مشتریان",
      value: formatNumber(data.customers_total),
      icon: Users,
    },
  ];

  const columns: Column<DashboardRecentVisit>[] = [
    {
      key: "customer",
      header: "مشتری",
      render: (row) =>
        row.file_number
          ? `${row.file_number} — ${row.first_name ?? ""} ${row.last_name ?? ""}`
          : "—",
    },
    { key: "service", header: "خدمت", render: (row) => row.service_name ?? "—" },
    { key: "price", header: "مبلغ", render: (row) => formatToman(row.price) },
    {
      key: "when",
      header: "زمان",
      render: (row) => (
        <span className="text-muted-foreground">{formatJalaliDateTime(row.performed_at)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">سلام، {user?.name ?? user?.phone ?? ""}</h1>
        <p className="mt-1 text-sm text-muted-foreground">خلاصهٔ عملکرد کلینیک</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.label}
                </CardTitle>
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon className="size-4" />
                </span>
              </CardHeader>
              <CardContent>
                <span className="text-xl font-bold">{kpi.value}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">روند ۸ هفتهٔ اخیر</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <LazyTrendChart points={data.trend_weeks} granularity="weekly" />
          <TrendLegend />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">آخرین خدمات</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            rows={data.recent_visits}
            rowKey={(row) => row.id}
            emptyMessage="خدمتی ثبت نشده است."
          />
        </CardContent>
      </Card>
    </div>
  );
}
