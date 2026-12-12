"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/native-select";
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
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: lines } = useServiceLines();
  const { data, isLoading } = useVisits({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    service_line_id: lineId || undefined,
  });
  const remove = useDeleteVisit();
  const [deleting, setDeleting] = useState<Visit | null>(null);

  const columns: Column<Visit>[] = [
    {
      key: "customer",
      header: "مشتری",
      render: (row) => (
        <span>
          {row.customer ? `${row.customer.file_number} — ${row.customer.full_name}` : "-"}
        </span>
      ),
    },
    {
      key: "service",
      header: "خدمت",
      render: (row) => <span className="font-medium">{row.service?.name ?? "-"}</span>,
    },
    {
      key: "line",
      header: "لاین",
      render: (row) => (
        <span className="text-muted-foreground">{row.service_line?.name ?? "-"}</span>
      ),
    },
    {
      key: "expert",
      header: "کارشناس",
      render: (row) => <span className="text-muted-foreground">{row.expert?.name ?? "-"}</span>,
    },
    { key: "price", header: "قیمت", render: (row) => formatToman(row.price) },
    {
      key: "performed_at",
      header: "تاریخ و ساعت",
      render: (row) => formatJalaliDateTime(row.performed_at),
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/admin/visits/${row.id}/edit`}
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
    <div className="space-y-6">
      <PageHeader
        title="خدمات انجام‌شده"
        description="ثبت و مدیریت خدماتی که برای مشتریان انجام شده است"
      />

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
              placeholder="جستجوی نام مشتری یا شمارهٔ پرونده…"
              className="pe-9"
            />
          </div>
          <NativeSelect
            value={lineId}
            onChange={(event) => {
              setLineId(Number(event.target.value));
              setPage(1);
            }}
            className="w-44"
          >
            <option value={0}>همهٔ لاین‌ها</option>
            {(lines ?? []).map((line) => (
              <option key={line.id} value={line.id}>
                {line.name}
              </option>
            ))}
          </NativeSelect>
          <Link href="/admin/visits/new" className={buttonVariants()}>
            <Plus className="size-4" />
            ثبت خدمت
          </Link>
        </div>

        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          loading={isLoading}
          rowKey={(row) => row.id}
          emptyMessage="خدمتی ثبت نشده است."
        />

        {data ? (
          <Pagination
            currentPage={data.meta.current_page}
            lastPage={data.meta.last_page}
            total={data.meta.total}
            onPageChange={setPage}
          />
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف خدمت"
        description="آیا از حذف این خدمت مطمئن هستید؟"
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
