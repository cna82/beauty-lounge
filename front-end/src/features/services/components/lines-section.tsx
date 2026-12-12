"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { ListToolbar } from "@/components/list/list-toolbar";
import { formatNumber } from "@/lib/format";
import { useDeleteServiceLine, useServiceLines } from "../hooks";
import type { ServiceLine } from "../types";

export function LinesSection() {
  const { data, isLoading, isError, refetch } = useServiceLines();
  const remove = useDeleteServiceLine();
  const [deleting, setDeleting] = useState<ServiceLine | null>(null);

  const columns: Column<ServiceLine>[] = [
    {
      key: "name",
      header: "نام لاین",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "slug",
      header: "نامک",
      render: (row) => <span className="text-muted-foreground">{row.slug}</span>,
    },
    {
      key: "services_count",
      header: "تعداد سرویس",
      render: (row) => formatNumber(row.services_count ?? 0),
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
          <Link
            href={`/admin/service-lines/${row.id}/edit`}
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
      <ListToolbar className="justify-end">
        <Link href="/admin/service-lines/new" className={buttonVariants()}>
          <Plus className="size-4" />
          افزودن لاین
        </Link>
      </ListToolbar>

      <DataTable
        columns={columns}
        rows={data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        rowKey={(row) => row.id}
        emptyMessage="لاینی ثبت نشده است."
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف لاین"
        description={`آیا از حذف «${deleting?.name ?? ""}» مطمئن هستید؟ سرویس‌های این لاین نیز حذف می‌شوند.`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
