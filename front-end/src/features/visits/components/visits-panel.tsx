"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect } from "@/components/native-select";
import { SearchInput } from "@/components/list/search-input";
import {
  DateRangeFilter,
  presetRange,
  type DateRange,
  type DateRangePreset,
} from "@/components/list/date-range-filter";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatJalaliDateTime, formatToman } from "@/lib/format";
import { useServiceLines } from "@/features/services/hooks";
import { useDeleteVisit, useVisits } from "../hooks";
import type { Visit } from "../types";

export function VisitsPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [lineId, setLineId] = useState(0);
  const [preset, setPreset] = useState<DateRangePreset>("month");
  const [range, setRange] = useState<DateRange>(() => presetRange("month", { from: "", to: "" }));
  const [sort, setSort] = useState<{ by: string; dir: "asc" | "desc" } | null>(null);
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: lines } = useServiceLines();
  const { data, isLoading, isError, refetch } = useVisits({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    service_line_id: lineId || undefined,
    from: range.from || undefined,
    to: range.to || undefined,
    sort_by: sort?.by,
    sort_dir: sort?.dir,
  });
  const remove = useDeleteVisit();
  const [deleting, setDeleting] = useState<Visit | null>(null);

  function pickPreset(next: DateRangePreset) {
    setPreset(next);
    if (next !== "custom") setRange(presetRange(next, range));
    setPage(1);
  }

  const columns: Column<Visit>[] = [
    {
      key: "customer",
      header: "مشتری",
      cardRole: "title",
      render: (row) =>
        row.customer ? (
          <span className="flex items-center gap-2">
            <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground tabular">
              {row.customer.file_number}
            </span>
            <span className="font-medium">{row.customer.full_name}</span>
          </span>
        ) : (
          "—"
        ),
    },
    {
      key: "service",
      header: "خدمت",
      render: (row) => <span className="font-medium">{row.service?.name ?? "—"}</span>,
    },
    {
      key: "line",
      header: "لاین",
      render: (row) =>
        row.service_line?.name ? (
          <Badge variant="muted">{row.service_line.name}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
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
      sortKey: "price",
      render: (row) => <span className="font-medium tabular">{formatToman(row.price)}</span>,
    },
    {
      key: "material_cost",
      header: "هزینهٔ مصرفی",
      sortKey: "material_cost",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">{formatToman(row.material_cost)}</span>
      ),
    },
    {
      key: "profit",
      header: "سود",
      sortKey: "profit",
      render: (row) => (
        <span className="font-medium text-primary tabular">{formatToman(row.profit)}</span>
      ),
    },
    {
      key: "performed_at",
      header: "تاریخ و ساعت",
      sortKey: "performed_at",
      render: (row) => (
        <span className="text-muted-foreground tabular">
          {formatJalaliDateTime(row.performed_at)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (row) => (
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/admin/visits/${row.id}/edit`}
                  aria-label="ویرایش خدمت"
                  className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                />
              }
            >
              <Pencil className="size-4" />
            </TooltipTrigger>
            <TooltipContent>ویرایش</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="حذف خدمت"
                  onClick={() => setDeleting(row)}
                />
              }
            >
              <Trash2 className="size-4 text-destructive" />
            </TooltipTrigger>
            <TooltipContent>حذف</TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "خدمات انجام‌شده" }]}
        title="خدمات انجام‌شده"
        description="ثبت و مدیریت خدماتی که برای مشتریان انجام شده است"
        actions={
          <Link href="/admin/visits/new" className={buttonVariants({ variant: "brand" })}>
            <Plus className="size-4" />
            ثبت خدمت
          </Link>
        }
      />

      <DateRangeFilter
        preset={preset}
        onPresetChange={pickPreset}
        value={range}
        onChange={(next) => {
          setRange(next);
          setPage(1);
        }}
      />

      <DataTable
        densityToggle
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        title="فهرست خدمات"
        toolbar={
          <>
            <SearchInput
              value={search}
              onValueChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="جستجوی نام مشتری یا شمارهٔ پرونده…"
            />
            <NativeSelect
              aria-label="فیلتر لاین"
              className="w-48"
              value={lineId}
              onChange={(event) => {
                setLineId(Number(event.target.value));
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
          </>
        }
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        rowKey={(row) => row.id}
        emptyMessage="در این بازه خدمتی ثبت نشده است."
      />

      {data ? (
        <Pagination
          currentPage={data.meta.current_page}
          lastPage={data.meta.last_page}
          total={data.meta.total}
          onPageChange={setPage}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف خدمت"
        description="آیا از حذف این خدمت مطمئن هستید؟ این عمل بازگشت‌پذیر نیست."
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
