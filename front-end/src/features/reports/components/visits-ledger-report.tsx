"use client";

import { useState } from "react";
import {
  Boxes,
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { NativeSelect } from "@/components/native-select";
import { DataTable, type Column } from "@/components/data-table";
import { Pagination } from "@/components/pagination";
import { ErrorState } from "@/components/states/error-state";
import {
  DateRangeFilter,
  presetRange,
  type DateRange,
  type DateRangePreset,
} from "@/components/list/date-range-filter";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useServiceLines, useServices } from "@/features/services/hooks";
import { formatJalaliDate, formatNumber, formatToman } from "@/lib/format";
import { downloadReport } from "../api";
import { useVisitLedger } from "../hooks";
import type { VisitLedgerRow } from "../types";

/**
 * The income ledger: every performed visit with what the customer paid, the
 * materials consumed and the resulting profit.
 */
export function VisitsLedgerReport() {
  const [page, setPage] = useState(1);
  const [preset, setPreset] = useState<DateRangePreset>("month");
  const [range, setRange] = useState<DateRange>(() => presetRange("month", { from: "", to: "" }));
  const [lineId, setLineId] = useState(0);
  const [serviceId, setServiceId] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: lines } = useServiceLines();
  const { data: servicesData } = useServices({
    service_line_id: lineId || undefined,
    per_page: 200,
  });

  const params = {
    page,
    per_page: 12,
    from: range.from || undefined,
    to: range.to || undefined,
    service_line_id: lineId || undefined,
    service_id: serviceId || undefined,
    search: debouncedSearch || undefined,
  };

  const { data, isLoading, isError, refetch } = useVisitLedger(params);
  const summary = data?.summary;

  const exportParams = {
    from: range.from,
    to: range.to,
    service_line_id: lineId || undefined,
    service_id: serviceId || undefined,
    search: debouncedSearch || undefined,
  };

  const hasFilters = Boolean(lineId || serviceId || search);

  const columns: Column<VisitLedgerRow>[] = [
    {
      key: "customer",
      header: "مشتری",
      cardRole: "title",
      render: (row) => (
        <span className="flex items-center gap-2">
          <span className="font-medium">{row.customer.full_name}</span>
          <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.6875rem] text-muted-foreground tabular">
            {row.customer.file_number}
          </span>
        </span>
      ),
    },
    {
      key: "service",
      header: "خدمت",
      render: (row) => <span>{row.service?.name ?? "—"}</span>,
    },
    {
      key: "line",
      header: "لاین",
      render: (row) =>
        row.service_line ? <Badge variant="muted">{row.service_line.name}</Badge> : <span>—</span>,
    },
    {
      key: "expert",
      header: "کارشناس",
      hideOnTablet: true,
      render: (row) => <span className="text-muted-foreground">{row.expert?.name ?? "—"}</span>,
    },
    {
      key: "price",
      header: "دریافتی",
      render: (row) => <span className="font-medium tabular">{formatToman(row.price)}</span>,
    },
    {
      key: "material_cost",
      header: "هزینهٔ مصرفی",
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
    {
      key: "date",
      header: "تاریخ",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">
          {formatJalaliDate(row.performed_at, { dateStyle: "short" })}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <Card className="overflow-visible">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>بازه و فیلترها</CardTitle>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadReport("visits", "csv", exportParams)}
            >
              <FileText className="size-4" />
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadReport("visits", "xlsx", exportParams)}
            >
              <FileSpreadsheet className="size-4" />
              Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <DateRangeFilter
            preset={preset}
            onPresetChange={(next) => {
              setPreset(next);
              if (next !== "custom") setRange(presetRange(next, range));
              setPage(1);
            }}
            value={range}
            onChange={(next) => {
              setRange(next);
              setPage(1);
            }}
          />
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-44 space-y-1.5">
              <span className="text-caption text-muted-foreground">لاین</span>
              <NativeSelect
                aria-label="فیلتر لاین"
                value={lineId}
                onChange={(event) => {
                  setLineId(Number(event.target.value));
                  setServiceId(0);
                  setPage(1);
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
            <div className="w-48 space-y-1.5">
              <span className="text-caption text-muted-foreground">خدمت</span>
              <NativeSelect
                aria-label="فیلتر خدمت"
                value={serviceId}
                onChange={(event) => {
                  setServiceId(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={0}>همهٔ خدمات</option>
                {(servicesData?.data ?? []).map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="min-w-48 flex-1 space-y-1.5">
              <span className="text-caption text-muted-foreground">جستجوی مشتری</span>
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="نام یا شمارهٔ پرونده…"
              />
            </div>
            {hasFilters ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => {
                  setLineId(0);
                  setServiceId(0);
                  setSearch("");
                  setPage(1);
                }}
              >
                <X className="size-4" />
                پاک کردن
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading || !summary ? (
          Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-xl" />
          ))
        ) : (
          <>
            <StatCard label="درآمد کل" value={formatToman(summary.revenue)} icon={Coins} emphasis />
            <StatCard label="هزینهٔ مصرفی" value={formatToman(summary.material_cost)} icon={Boxes} />
            <StatCard
              label="سود"
              value={formatToman(summary.profit)}
              icon={PiggyBank}
              tone="success"
            />
            <StatCard
              label="تعداد خدمات"
              value={formatNumber(summary.visits)}
              icon={Receipt}
              tone="info"
            />
            <StatCard
              label="مشتریان"
              value={formatNumber(summary.customers)}
              icon={Users}
              tone="gold"
            />
          </>
        )}
      </div>

      {isError ? (
        <ErrorState
          title="بارگذاری ناموفق"
          description="دریافت دفتر مراجعات با مشکل مواجه شد."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              تلاش دوباره
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="pt-5">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              loading={isLoading}
              rowKey={(row) => row.id}
              stickyHeader={false}
              emptyMessage="در این بازه مراجعه‌ای ثبت نشده است."
            />
          </CardContent>
        </Card>
      )}

      {data ? (
        <Pagination
          currentPage={data.meta.current_page}
          lastPage={data.meta.last_page}
          total={data.meta.total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
