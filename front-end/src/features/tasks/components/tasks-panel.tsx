"use client";

import { useState } from "react";
import Link from "next/link";
import { ListChecks, Pencil, Send, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect } from "@/components/native-select";
import { SearchInput } from "@/components/list/search-input";
import { SegmentedControl } from "@/components/ui/segmented";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatJalaliDate } from "@/lib/format";
import { useDeleteTask, useTaskMeta, useTasks, useUpdateTask } from "../hooks";
import { PRIORITY_TONES, STATUS_TONES, type Task, type TaskStatus } from "../types";

type Scope = "all" | "today" | "open" | "overdue" | "upcoming";

const SCOPES: { value: Scope; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "today", label: "امروز" },
  { value: "open", label: "باز" },
  { value: "overdue", label: "عقب‌افتاده" },
  { value: "upcoming", label: "پیش‌رو" },
];

export function TasksPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [assigneeId, setAssigneeId] = useState(0);
  const [status, setStatus] = useState<TaskStatus | "">("");
  const [scope, setScope] = useState<Scope>("all");
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [sort, setSort] = useState<{ by: string; dir: "asc" | "desc" } | null>(null);
  const debouncedSearch = useDebouncedValue(search, 350);

  const { data: meta } = useTaskMeta();
  const { data, isLoading, isError, refetch } = useTasks({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    assignee_id: assigneeId || undefined,
    status: status || undefined,
    scope: scope === "all" ? undefined : scope,
    sort_by: sort?.by,
    sort_dir: sort?.dir,
  });
  const update = useUpdateTask();
  const remove = useDeleteTask();

  const columns: Column<Task>[] = [
    {
      key: "title",
      header: "وظیفه",
      sortKey: "title",
      cardRole: "title",
      render: (row) => (
        <span className="flex flex-col gap-0.5">
          <span className="font-medium">{row.title}</span>
          {row.description ? (
            <span className="line-clamp-1 text-[0.6875rem] text-muted-foreground">
              {row.description}
            </span>
          ) : null}
        </span>
      ),
    },
    {
      key: "assignee",
      header: "کارشناس",
      render: (row) => <span className="text-muted-foreground">{row.assignee?.name ?? "—"}</span>,
    },
    {
      key: "due",
      header: "سررسید",
      sortKey: "due_date",
      render: (row) => (
        <span className="flex flex-col gap-0.5">
          <span className="tabular">{formatJalaliDate(row.due_date, { dateStyle: "short" })}</span>
          {row.due_time ? (
            <span className="text-[0.6875rem] text-muted-foreground tabular" dir="ltr">
              {row.due_time}
            </span>
          ) : null}
        </span>
      ),
    },
    {
      key: "recurrence",
      header: "تکرار",
      hideOnTablet: true,
      render: (row) => <Badge variant="muted">{row.recurrence_label}</Badge>,
    },
    {
      key: "priority",
      header: "اولویت",
      render: (row) => <Badge variant={PRIORITY_TONES[row.priority]}>{row.priority_label}</Badge>,
    },
    {
      key: "status",
      header: "وضعیت",
      sortKey: "status",
      render: (row) => (
        <span className="flex items-center gap-1.5">
          <Badge variant={STATUS_TONES[row.status]}>{row.status_label}</Badge>
          {row.is_overdue ? (
            <Badge variant="destructive" className="text-[0.625rem]">
              عقب‌افتاده
            </Badge>
          ) : null}
          <NativeSelect
            aria-label="تغییر وضعیت وظیفه"
            className="h-8 w-32 text-xs"
            value={row.status}
            disabled={update.isPending}
            onChange={(event) =>
              update.mutate({ id: row.id, payload: { status: event.target.value as TaskStatus } })
            }
          >
            {(meta?.statuses ?? []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-20",
      render: (row) => (
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/admin/tasks/${row.id}/edit`}
                  aria-label="ویرایش وظیفه"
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
                  aria-label="حذف وظیفه"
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
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "وظایف روزانه" }]}
        title="وظایف روزانه"
        description="تعریف وظیفه برای کارشناسان و پرسنل؛ سیستم وظیفه را به کارشناس مربوطه تحویل می‌دهد."
        actions={
          <Link href="/admin/tasks/new" className={buttonVariants({ variant: "brand" })}>
            <Send className="size-4" />
            ارسال وظیفه
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          size="sm"
          ariaLabel="بازهٔ وظایف"
          value={scope}
          onValueChange={(next) => {
            setScope(next);
            setPage(1);
          }}
          options={SCOPES}
        />
      </div>

      <DataTable
        densityToggle
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        title="فهرست وظایف"
        toolbar={
          <>
            <SearchInput
              value={search}
              onValueChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="جستجوی عنوان وظیفه…"
            />
            <NativeSelect
              aria-label="فیلتر کارشناس"
              className="w-44"
              value={assigneeId}
              onChange={(event) => {
                setAssigneeId(Number(event.target.value));
                setPage(1);
              }}
            >
              <option value={0}>همهٔ کارشناسان</option>
              {(meta?.assignees ?? []).map((assignee) => (
                <option key={assignee.id} value={assignee.id}>
                  {assignee.name ?? assignee.phone}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              aria-label="فیلتر وضعیت"
              className="w-36"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as TaskStatus | "");
                setPage(1);
              }}
            >
              <option value="">همهٔ وضعیت‌ها</option>
              {(meta?.statuses ?? []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </>
        }
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        rowKey={(row) => row.id}
        emptyMessage="وظیفه‌ای با این فیلترها یافت نشد."
      />

      {data ? (
        <Pagination
          currentPage={data.meta.current_page}
          lastPage={data.meta.last_page}
          total={data.meta.total}
          onPageChange={setPage}
        />
      ) : null}

      <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
        <ListChecks className="size-3.5" aria-hidden="true" />
        وظایف تکرارشونده هر روز به‌صورت خودکار برای کارشناس ساخته می‌شوند.
      </p>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف وظیفه"
        description={`آیا از حذف «${deleting?.title ?? ""}» مطمئن هستید؟ این عمل بازگشت‌پذیر نیست.`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
