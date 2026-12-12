"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { NativeSelect } from "@/components/native-select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { ListToolbar } from "@/components/list/list-toolbar";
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
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: lines } = useServiceLines();
  const { data, isLoading, isError, refetch } = useServices({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    service_line_id: lineId || undefined,
  });
  const remove = useDeleteService();
  const [deleting, setDeleting] = useState<Service | null>(null);

  const columns: Column<Service>[] = [
    {
      key: "name",
      header: "نام سرویس",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "line",
      header: "لاین",
      render: (row) => (
        <span className="text-muted-foreground">{row.service_line?.name ?? "-"}</span>
      ),
    },
    {
      key: "duration",
      header: "مدت",
      render: (row) => `${formatNumber(row.duration_minutes)} دقیقه`,
    },
    { key: "price", header: "قیمت", render: (row) => formatToman(row.price) },
    {
      key: "is_active",
      header: "وضعیت",
      render: (row) => (
        <Badge variant={row.is_active ? "secondary" : "outline"}>
          {row.is_active ? "فعال" : "غیرفعال"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/admin/services/${row.id}/edit`}
            aria-label="ویرایش"
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Pencil className="size-4" />
          </Link>
          <Button variant="ghost" size="icon-sm" aria-label="حذف" onClick={() => setDeleting(row)}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ListToolbar>
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="جستجوی نام سرویس…"
        />
        <NativeSelect
          value={lineId}
          onChange={(event) => {
            setLineId(Number(event.target.value));
            setPage(1);
          }}
          className="w-48"
        >
          <option value={0}>همهٔ لاین‌ها</option>
          {(lines ?? []).map((line) => (
            <option key={line.id} value={line.id}>
              {line.name}
            </option>
          ))}
        </NativeSelect>
        <Link href="/admin/services/new" className={buttonVariants()}>
          <Plus className="size-4" />
          افزودن سرویس
        </Link>
      </ListToolbar>

      <DataTable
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
        description={`آیا از حذف «${deleting?.name ?? ""}» مطمئن هستید؟`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
