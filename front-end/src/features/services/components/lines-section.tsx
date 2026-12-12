"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { formatNumber } from "@/lib/format";
import { useDeleteServiceLine, useServiceLines } from "../hooks";
import type { ServiceLine } from "../types";
import { LineFormDialog } from "./line-form-dialog";

export function LinesSection() {
  const { data, isLoading } = useServiceLines();
  const remove = useDeleteServiceLine();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceLine | null>(null);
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
      <div className="flex justify-end">
        <Button
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="size-4" />
          افزودن لاین
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={data ?? []}
        loading={isLoading}
        rowKey={(row) => row.id}
        emptyMessage="لاینی ثبت نشده است."
      />

      <LineFormDialog open={dialogOpen} onOpenChange={setDialogOpen} line={editing} />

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
