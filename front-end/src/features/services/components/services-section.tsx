"use client";

import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/native-select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { Pagination } from "@/components/pagination";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatNumber, formatToman } from "@/lib/format";
import { useDeleteService, useServiceLines, useServices } from "../hooks";
import type { Service } from "../types";
import { ServiceFormDialog } from "./service-form-dialog";

export function ServicesSection() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [lineId, setLineId] = useState(0);
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: lines } = useServiceLines();
  const { data, isLoading } = useServices({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    service_line_id: lineId || undefined,
  });
  const remove = useDeleteService();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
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
    {
      key: "price",
      header: "قیمت",
      render: (row) => formatToman(row.price),
    },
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
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="ویرایش"
            onClick={() => {
              setEditing(row);
              setDialogOpen(true);
            }}
          >
            <Pencil className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="حذف" onClick={() => setDeleting(row)}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="جستجوی نام سرویس…"
            className="pe-9"
          />
        </div>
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
        <Button
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="size-4" />
          افزودن سرویس
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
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

      <ServiceFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        service={editing}
        lines={lines ?? []}
      />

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
