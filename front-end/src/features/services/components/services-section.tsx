"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect } from "@/components/native-select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { SearchInput } from "@/components/list/search-input";
import { Pagination } from "@/components/pagination";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatNumber, formatToman } from "@/lib/format";
import { useDeleteService, useServiceLines, useServices } from "../hooks";
import type { Service } from "../types";

export function ServicesSection() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [lineId, setLineId] = useState(0);
  const [sort, setSort] = useState<{ by: string; dir: "asc" | "desc" } | null>(null);
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: lines } = useServiceLines();
  const { data, isLoading, isError, refetch } = useServices({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    service_line_id: lineId || undefined,
    sort_by: sort?.by,
    sort_dir: sort?.dir,
  });
  const remove = useDeleteService();
  const [deleting, setDeleting] = useState<Service | null>(null);

  const columns: Column<Service>[] = [
    {
      key: "name",
      header: "نام سرویس",
      sortKey: "name",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.name}</span>,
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
      key: "duration",
      header: "مدت",
      sortKey: "duration_minutes",
      render: (row) => (
        <span className="text-muted-foreground tabular">
          {formatNumber(row.duration_minutes)} دقیقه
        </span>
      ),
    },
    {
      key: "price",
      header: "قیمت",
      sortKey: "price",
      render: (row) => <span className="font-medium tabular">{formatToman(row.price)}</span>,
    },
    {
      key: "is_active",
      header: "وضعیت",
      sortKey: "is_active",
      render: (row) =>
        row.is_active ? (
          <Badge variant="success">فعال</Badge>
        ) : (
          <Badge variant="muted">غیرفعال</Badge>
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
                  href={`/admin/services/${row.id}/edit`}
                  aria-label="ویرایش سرویس"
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
                  aria-label="حذف سرویس"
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
    <div className="space-y-4">
      <DataTable
        densityToggle
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        title="فهرست سرویس‌ها"
        toolbar={
          <>
            <SearchInput
              value={search}
              onValueChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="جستجوی نام سرویس…"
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
            <Link
              href="/admin/services/new"
              className={buttonVariants({ variant: "brand", size: "default" })}
            >
              <Plus className="size-4" />
              افزودن سرویس
            </Link>
          </>
        }
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        rowKey={(row) => row.id}
        emptyMessage="سرویسی یافت نشد."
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
        title="حذف سرویس"
        description={`آیا از حذف «${deleting?.name ?? ""}» مطمئن هستید؟ این عمل بازگشت‌پذیر نیست.`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
