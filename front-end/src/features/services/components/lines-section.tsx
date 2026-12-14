"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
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
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "slug",
      header: "نامک",
      render: (row) => (
        <bdi dir="ltr" className="font-mono text-caption text-muted-foreground">
          {row.slug}
        </bdi>
      ),
    },
    {
      key: "services_count",
      header: "تعداد سرویس",
      render: (row) => <span className="tabular">{formatNumber(row.services_count ?? 0)}</span>,
    },
    {
      key: "is_active",
      header: "وضعیت",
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
                  href={`/admin/service-lines/${row.id}/edit`}
                  aria-label="ویرایش لاین"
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
                  aria-label="حذف لاین"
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
        title="فهرست لاین‌ها"
        toolbar={
          <Link href="/admin/service-lines/new" className={buttonVariants({ variant: "brand" })}>
            <Plus className="size-4" />
            افزودن لاین
          </Link>
        }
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
