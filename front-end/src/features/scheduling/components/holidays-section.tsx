"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { formatJalaliDate } from "@/lib/format";
import { toHm } from "../weekdays";
import { useDeleteHoliday, useHolidays } from "../hooks";
import type { Holiday, ScheduleKind } from "../types";
import { HolidayFormDialog } from "./holiday-form-dialog";

export function HolidaysSection({ kind }: { kind: ScheduleKind }) {
  const { data, isLoading } = useHolidays(kind);
  const remove = useDeleteHoliday(kind);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Holiday | null>(null);

  const isBlocked = kind === "blocked";

  const columns: Column<Holiday>[] = [
    {
      key: "date",
      header: "تاریخ",
      render: (row) => <span className="font-medium">{formatJalaliDate(row.date)}</span>,
    },
    {
      key: "type",
      header: "بازه",
      render: (row) =>
        row.is_full_day || !row.start_time ? (
          <Badge variant="secondary">تمام‌روز</Badge>
        ) : (
          <Badge variant="outline">
            {toHm(row.start_time)} تا {toHm(row.end_time ?? "")}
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
          {isBlocked ? "افزودن زمان مسدود" : "افزودن تعطیلی"}
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={data ?? []}
        loading={isLoading}
        rowKey={(row) => row.id}
        emptyMessage={isBlocked ? "زمان مسدودی ثبت نشده است." : "تعطیلی ثبت نشده است."}
      />

      {dialogOpen ? (
        <HolidayFormDialog
          open
          kind={kind}
          onOpenChange={(open) => {
            if (!open) setDialogOpen(false);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title={isBlocked ? "حذف زمان مسدود" : "حذف تعطیلی"}
        description="آیا از حذف این مورد مطمئن هستید؟"
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
