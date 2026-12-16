"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck,
  ClipboardList,
  DollarSign,
  ListChecks,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { ErrorState } from "@/components/states/error-state";
import { useMe } from "@/features/auth/hooks";
import { formatJalaliDate, formatJalaliDateTime, formatNumber } from "@/lib/format";
import { useDashboard } from "../hooks";
import type { DashboardRecentVisit } from "../types";
import { LazyVisitsTrendChart } from "./visits-trend-chart-lazy";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "صبح بخیر";
  if (hour < 17) return "ظهر بخیر";
  return "شب بخیر";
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
      <Skeleton className="h-40 rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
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

  const today = new Date();
  // Bars are scaled against the busiest line so the smallest line stays visible.
  const busiest = Math.max(1, ...data.lines.map((line) => line.customers));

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
      key: "line",
      header: "لاین",
      render: (row) =>
        row.service_line_name ? (
          <Badge variant="muted">{row.service_line_name}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "expert",
      header: "کارشناس",
      hideOnTablet: true,
      render: (row) => <span className="text-muted-foreground">{row.expert_name ?? "—"}</span>,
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

      {/* Operational KPIs only — every financial figure lives in /admin/reports. */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="خدمات امروز"
          value={formatNumber(data.today.visits)}
          icon={CalendarCheck}
          emphasis
          hint={`${formatNumber(data.today.customers)} مراجع امروز`}
        />
        <StatCard
          label="مراجعین امروز"
          value={formatNumber(data.today.customers)}
          icon={Users}
          hint={`کل مشتریان: ${formatNumber(data.customers_total)}`}
        />
        <StatCard
          label="مشتریان جدید"
          value={formatNumber(data.month.new_customers)}
          icon={UserPlus}
          tone="gold"
          hint="در این ماه"
        />
        <StatCard
          label="وظایف امروز"
          value={formatNumber(data.tasks.due_today)}
          icon={ListChecks}
          tone={data.tasks.overdue > 0 ? "destructive" : "info"}
          hint={
            data.tasks.overdue > 0
              ? `${formatNumber(data.tasks.overdue)} وظیفهٔ عقب‌افتاده`
              : `${formatNumber(data.tasks.done_today)} انجام‌شده`
          }
        />
      </div>

      {/* The headline answer: how many patients each service line has. */}
      <section aria-labelledby="lines-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="lines-heading" className="text-heading">
              مراجعین هر لاین
            </h2>
            <p className="mt-1 text-caption text-muted-foreground">
              شمار مشتریان ثبت‌شده در هر لاین؛ مشتری می‌تواند در چند لاین باشد.
            </p>
          </div>
          <Link
            href="/admin/customers"
            className="flex items-center gap-1 text-caption font-medium text-primary transition-colors hover:text-primary/80"
          >
            مدیریت مشتریان
            <ArrowLeft className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {data.lines.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-caption text-muted-foreground">
              هنوز لاینی ثبت نشده است.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.lines.map((line) => (
              <Card key={line.service_line_id} className="overflow-hidden">
                <CardContent className="space-y-3 pt-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-caption text-muted-foreground">{line.name}</p>
                      <p className="mt-1 flex items-baseline gap-1.5">
                        <span className="font-heading text-2xl font-semibold tabular">
                          {formatNumber(line.customers)}
                        </span>
                        <span className="text-[0.6875rem] text-muted-foreground">مراجع</span>
                      </p>
                    </div>
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Sparkles className="size-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.round((line.customers / busiest) * 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[0.6875rem] text-muted-foreground">
                    <span>۳۰ روز: {formatNumber(line.visitors)} مراجع</span>
                    <span>این ماه: {formatNumber(line.visits)} خدمت</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>روند ۸ هفتهٔ اخیر</CardTitle>
              <p className="mt-1 text-caption text-muted-foreground">تعداد خدمات انجام‌شده</p>
            </div>
          </CardHeader>
          <CardContent>
            <LazyVisitsTrendChart points={data.trend_weeks} />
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
                  <ClipboardList className="size-4" aria-hidden="true" />
                  خدمات ماه
                </dt>
                <dd className="font-semibold tabular">{formatNumber(data.month.visits)}</dd>
              </div>
              <div className="h-px bg-border/70" />
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption text-muted-foreground">
                  <Users className="size-4" aria-hidden="true" />
                  مراجعین ماه
                </dt>
                <dd className="font-semibold tabular">{formatNumber(data.month.customers)}</dd>
              </div>
              <div className="h-px bg-border/70" />
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption text-muted-foreground">
                  <UserPlus className="size-4" aria-hidden="true" />
                  مشتریان جدید
                </dt>
                <dd className="font-semibold tabular">{formatNumber(data.month.new_customers)}</dd>
              </div>
              <div className="h-px bg-border/70" />
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption text-muted-foreground">
                  <AlertTriangle className="size-4" aria-hidden="true" />
                  وظایف عقب‌افتاده
                </dt>
                <dd className="font-semibold tabular">{formatNumber(data.tasks.overdue)}</dd>
              </div>
            </dl>

            <div className="rounded-lg border border-border/60 bg-surface-2/50 p-3">
              <p className="text-[0.6875rem] text-muted-foreground">
                درآمد، هزینهٔ مصرفی و سود در بخش گزارش‌ها است.
              </p>
              <Link
                href="/admin/reports"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "mt-2 w-full",
                })}
              >
                <DollarSign className="size-4" />
                گزارش مالی
              </Link>
            </div>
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
