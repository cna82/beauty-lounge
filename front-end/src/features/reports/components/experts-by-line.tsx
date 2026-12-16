"use client";

import { useState } from "react";
import { Boxes, Coins, PiggyBank, Receipt, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { NativeSelect } from "@/components/native-select";
import { DataTable, type Column } from "@/components/data-table";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { ErrorState } from "@/components/states/error-state";
import { useServiceLines, useServices } from "@/features/services/hooks";
import { formatNumber, formatToman } from "@/lib/format";
import { useReportExperts } from "../hooks";
import type { ExpertReport } from "../types";
import { LazyExpertsBarChart } from "./experts-bar-chart-lazy";

export function ExpertsByLine() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [lineId, setLineId] = useState(0);
  const [serviceId, setServiceId] = useState(0);

  const { data: lines } = useServiceLines();
  const { data: servicesData } = useServices({
    service_line_id: lineId || undefined,
    per_page: 200,
  });

  const params = {
    from: from || undefined,
    to: to || undefined,
    service_line_id: lineId || undefined,
    service_id: serviceId || undefined,
  };

  const { data: experts, isLoading, isError, refetch } = useReportExperts(params);

  const totals = (experts ?? []).reduce(
    (acc, expert) => ({
      revenue: acc.revenue + expert.revenue,
      material_cost: acc.material_cost + expert.material_cost,
      profit: acc.profit + expert.profit,
      visits: acc.visits + expert.visits,
      customers: acc.customers + expert.customers,
      new_customers: acc.new_customers + expert.new_customers,
    }),
    { revenue: 0, material_cost: 0, profit: 0, visits: 0, customers: 0, new_customers: 0 },
  );

  const columns: Column<ExpertReport>[] = [
    {
      key: "name",
      header: "کارشناس",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "customers",
      header: "مشتریان",
      render: (row) => <span className="tabular">{formatNumber(row.customers)}</span>,
    },
    {
      key: "new_customers",
      header: "مشتریان جدید",
      render: (row) => <span className="tabular">{formatNumber(row.new_customers)}</span>,
    },
    {
      key: "visits",
      header: "خدمات",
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
        <CardHeader>
          <CardTitle>انتخاب لاین و خدمات</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="w-44 space-y-1.5">
            <span className="text-caption text-muted-foreground">لاین</span>
            <NativeSelect
              aria-label="انتخاب لاین"
              value={lineId}
              onChange={(event) => {
                setLineId(Number(event.target.value));
                setServiceId(0);
              }}
            >
              <option value={0}>همهٔ لاین‌ها</option>
              {(lines ?? []).map((line) => (
                <option key={line.id} value={line.id}>
                  {line.name}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="w-44 space-y-1.5">
            <span className="text-caption text-muted-foreground">خدمت</span>
            <NativeSelect
              aria-label="انتخاب خدمت"
              value={serviceId}
              onChange={(event) => setServiceId(Number(event.target.value))}
            >
              <option value={0}>همهٔ خدمات</option>
              {(servicesData?.data ?? []).map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="w-40 space-y-1.5">
            <span className="text-caption text-muted-foreground">از تاریخ</span>
            <JalaliDatePicker value={from} onChange={setFrom} />
          </div>
          <div className="w-40 space-y-1.5">
            <span className="text-caption text-muted-foreground">تا تاریخ</span>
            <JalaliDatePicker value={to} onChange={setTo} />
          </div>
          {from || to || lineId || serviceId ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => {
                setFrom("");
                setTo("");
                setLineId(0);
                setServiceId(0);
              }}
            >
              <X className="size-4" />
              پاک کردن
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="درآمد کل" value={formatToman(totals.revenue)} icon={Coins} emphasis />
        <StatCard label="هزینهٔ مصرفی" value={formatToman(totals.material_cost)} icon={Boxes} />
        <StatCard label="سود" value={formatToman(totals.profit)} icon={PiggyBank} tone="success" />
        <StatCard label="خدمات انجام‌شده" value={formatNumber(totals.visits)} icon={Receipt} />
        <StatCard label="مشتریان" value={formatNumber(totals.customers)} icon={Users} tone="info" />
        <StatCard
          label="مشتریان جدید"
          value={formatNumber(totals.new_customers)}
          icon={UserPlus}
          tone="gold"
        />
      </div>

      {isError ? (
        <ErrorState
          title="بارگذاری ناموفق"
          description="دریافت گزارش کارشناسان با مشکل مواجه شد."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              تلاش دوباره
            </Button>
          }
        />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>مقایسهٔ درآمد کارشناسان</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-80 w-full rounded-xl" />
              ) : (
                <LazyExpertsBarChart experts={experts ?? []} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>جزئیات عملکرد</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={columns}
                rows={experts ?? []}
                loading={isLoading}
                rowKey={(row) => row.expert_id}
                stickyHeader={false}
                emptyMessage="داده‌ای برای این بازه نیست."
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
