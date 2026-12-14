"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { formatJalaliDate } from "@/lib/format";
import { toHm } from "../weekdays";
import { useDeleteHoliday, useHolidays } from "../hooks";
import type { Holiday, ScheduleKind } from "../types";
import { HolidayFormDialog } from "./holiday-form-dialog";

export function HolidaysSection({ kind }: { kind: ScheduleKind }) {
  const { data, isLoading, isError, refetch } = useHolidays(kind);
  const remove = useDeleteHoliday(kind);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Holiday | null>(null);

  const isBlocked = kind === "blocked";

  const columns: Column<Holiday>[] = [
    {
      key: "date",
      header: "تاریخ",
      cardRole: "title",
      render: (row) => <span className="font-medium">{formatJalaliDate(row.date)}</span>,
    },
    {
      key: "type",
      header: "بازه",
      render: (row) =>
        row.is_full_day || !row.start_time ? (
          <Badge variant="muted">تمام‌روز</Badge>
        ) : (
          <Badge variant="outline">
            <span className="tabular">
              {toHm(row.start_time)} تا {toHm(row.end_time ?? "")}
            </span>
          </Badge>
        ),
    },
    {
      key: "title",
      header: "عنوان",
      render: (row) => <span className="text-muted-foreground">{row.title ?? "—"}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-16",
      render: (row) => (
        <div className="flex items-center justify-end gap-0.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="حذف"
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
        title={isBlocked ? "زمان‌های مسدود" : "تعطیلات"}
        toolbar={
          <Button variant="brand" onClick={() => setDialogOpen(true)}>
            <Plus className="size-4" />
            {isBlocked ? "افزودن زمان مسدود" : "افزودن تعطیلی"}
          </Button>
        }
        columns={columns}
        rows={data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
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
