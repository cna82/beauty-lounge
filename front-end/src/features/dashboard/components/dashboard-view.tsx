"use client";

import Link from "next/link";
import { ArrowLeft, CalendarCheck, Coins, TrendingUp, UserPlus, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { ErrorState } from "@/components/states/error-state";
import { useMe } from "@/features/auth/hooks";
import { LazyTrendChart } from "@/features/reports/components/trend-chart-lazy";
import { TrendLegend } from "@/features/reports/components/trend-legend";
import { formatJalaliDate, formatJalaliDateTime, formatNumber, formatToman } from "@/lib/format";
import { useDashboard } from "../hooks";
import type { DashboardRecentVisit } from "../types";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "صبح بخیر";
  if (hour < 17) return "ظهر بخیر";
  return "شب بخیر";
}

/** Percentage change between the last two trend points (real, derived data). */
function trendDelta(series: number[]): number | undefined {
  if (series.length < 2) return undefined;
  const previous = series[series.length - 2];
  const last = series[series.length - 1];
  if (!previous) return undefined;
  return ((last - previous) / previous) * 100;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="space-y-2.5">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}

export function DashboardView() {
  const { data: user } = useMe();
  const { data, isLoading, isError, refetch } = useDashboard();

  if (isLoading) return <DashboardSkeleton />;
  if (isError || !data) {
    return (
      <ErrorState
        title="بارگذاری داشبورد ناموفق بود"
        description="ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید."
        action={
          <button className={buttonVariants({ variant: "outline" })} onClick={() => refetch()}>
            تلاش دوباره
          </button>
        }
      />
    );
  }

  const revenueSeries = data.trend_weeks.map((point) => point.revenue);
  const monthDelta = trendDelta(revenueSeries);
  const today = new Date();

  const columns: Column<DashboardRecentVisit>[] = [
    {
      key: "customer",
      header: "مشتری",
      cardRole: "title",
      render: (row) =>
        row.file_number ? (
          <span className="flex items-center gap-2">
            <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground tabular">
              {row.file_number}
            </span>
            <span className="font-medium">
              {row.first_name ?? ""} {row.last_name ?? ""}
            </span>
          </span>
        ) : (
          "—"
        ),
    },
    { key: "service", header: "خدمت", render: (row) => row.service_name ?? "—" },
    {
      key: "price",
      header: "مبلغ",
      render: (row) => <span className="font-medium tabular">{formatToman(row.price)}</span>,
    },
    {
      key: "when",
      header: "زمان",
      render: (row) => (
        <span className="text-muted-foreground">{formatJalaliDateTime(row.performed_at)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-title">
            {greeting()}،{" "}
            <span className="text-gradient-brand">{user?.name ?? user?.phone ?? ""}</span>
          </h1>
          <p className="mt-1 text-caption text-muted-foreground">
            {formatJalaliDate(today, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <Badge variant="success" className="h-6 gap-1.5 px-2.5">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          کلینیک فعال است
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="درآمد امروز"
          value={formatToman(data.today.revenue)}
          icon={Coins}
          emphasis
        />
        <StatCard
          label="خدمات امروز"
          value={formatNumber(data.today.visits)}
          icon={CalendarCheck}
          hint="خدمت ثبت‌شده"
        />
        <StatCard
          label="درآمد این ماه"
          value={formatToman(data.month.revenue)}
          icon={TrendingUp}
          sparkline={revenueSeries}
          delta={
            monthDelta === undefined ? undefined : { value: monthDelta, label: "نسبت به هفتهٔ قبل" }
          }
        />
        <StatCard
          label="مشتریان جدید"
          value={formatNumber(data.month.new_customers)}
          icon={UserPlus}
          tone="gold"
          hint="در این ماه"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>روند ۸ هفتهٔ اخیر</CardTitle>
              <p className="mt-1 text-caption text-muted-foreground">
                درآمد و تعداد خدمات انجام‌شده
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <LazyTrendChart points={data.trend_weeks} granularity="weekly" />
            <TrendLegend />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>خلاصهٔ ماه جاری</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption text-muted-foreground">
                  <TrendingUp className="size-4" aria-hidden="true" />
                  درآمد ماه
                </dt>
                <dd className="font-semibold tabular">{formatToman(data.month.revenue)}</dd>
              </div>
              <div className="h-px bg-border/70" />
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption text-muted-foreground">
                  <CalendarCheck className="size-4" aria-hidden="true" />
                  خدمات ماه
                </dt>
                <dd className="font-semibold tabular">{formatNumber(data.month.visits)}</dd>
              </div>
              <div className="h-px bg-border/70" />
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption text-muted-foreground">
                  <Coins className="size-4" aria-hidden="true" />
                  میانگین هر خدمت
                </dt>
                <dd className="font-semibold tabular">{formatToman(data.month.avg_per_visit)}</dd>
              </div>
              <div className="h-px bg-border/70" />
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption text-muted-foreground">
                  <Users className="size-4" aria-hidden="true" />
                  کل مشتریان
                </dt>
                <dd className="font-semibold tabular">{formatNumber(data.customers_total)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <DataTable
        title="آخرین خدمات"
        toolbar={
          <Link
            href="/admin/visits"
            className="flex items-center gap-1 text-caption font-medium text-primary transition-colors hover:text-primary/80"
          >
            مشاهدهٔ همه
            <ArrowLeft className="size-3.5" aria-hidden="true" />
          </Link>
        }
        columns={columns}
        rows={data.recent_visits}
        rowKey={(row) => row.id}
        stickyHeader={false}
        emptyMessage="خدمتی ثبت نشده است."
      />
    </div>
  );
}
