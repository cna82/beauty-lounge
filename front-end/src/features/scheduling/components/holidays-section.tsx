"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { formatJalaliDate } from "@/lib/format";
import { toHm } from "../weekdays";
import { useDeleteHoliday, useExperts, useHolidays } from "../hooks";
import type { Holiday } from "../types";
import { HolidayFormDialog } from "./holiday-form-dialog";

export function HolidaysSection() {
  const { data: experts } = useExperts();
  const { data, isLoading } = useHolidays();
  const remove = useDeleteHoliday();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Holiday | null>(null);

  const columns: Column<Holiday>[] = [
    {
      key: "date",
      header: "تاریخ",
      render: (row) => <span className="font-medium">{formatJalaliDate(row.date)}</span>,
    },
    {
      key: "scope",
      header: "دامنه",
      render: (row) => (row.expert ? (row.expert.name ?? `#${row.expert.id}`) : "کل کلینیک"),
    },
    {
      key: "type",
      header: "نوع",
      render: (row) =>
        row.is_full_day ? (
          <Badge variant="secondary">تمام‌روز</Badge>
        ) : (
          <Badge variant="outline">
            {toHm(row.start_time ?? "")} تا {toHm(row.end_time ?? "")}
          </Badge>
        ),
    },
    {
      key: "title",
      header: "عنوان",
      render: (row) => <span className="text-muted-foreground">{row.title ?? "-"}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-16",
      render: (row) => (
        <Button variant="ghost" size="icon-sm" aria-label="حذف" onClick={() => setDeleting(row)}>
          <Trash2 className="size-4 text-destructive" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="size-4" />
          افزودن تعطیلی
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={data ?? []}
        loading={isLoading}
        rowKey={(row) => row.id}
        emptyMessage="تعطیلی ثبت نشده است."
      />

      {dialogOpen ? (
        <HolidayFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setDialogOpen(false);
          }}
          experts={experts ?? []}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف تعطیلی"
        description="آیا از حذف این تعطیلی مطمئن هستید؟"
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
