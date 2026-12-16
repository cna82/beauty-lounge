"use client";

import { useParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { RecordSummary } from "@/components/record-summary";
import { formatJalaliDate } from "@/lib/format";
import { useTask } from "../hooks";
import { EditTaskForm } from "./task-form";

export function EditTaskView() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, isLoading, isError, refetch } = useTask(id);

  if (isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumbs={[
            { label: "پنل مدیریت", href: "/admin" },
            { label: "وظایف روزانه", href: "/admin/tasks" },
            { label: "ویرایش" },
          ]}
          title="ویرایش وظیفه"
        />
        <ErrorState
          title="وظیفه یافت نشد"
          description="این وظیفه وجود ندارد یا دسترسی به آن ممکن نیست."
          action={
            <button className={buttonVariants({ variant: "outline" })} onClick={() => refetch()}>
              تلاش دوباره
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "وظایف روزانه", href: "/admin/tasks" },
          { label: data.title },
        ]}
        title="ویرایش وظیفه"
        description={data.assignee?.name ?? undefined}
      />

      <RecordSummary
        items={[
          { label: "کارشناس", value: data.assignee?.name ?? "—" },
          { label: "وضعیت", value: data.status_label },
          { label: "سررسید", value: formatJalaliDate(data.due_date) },
          { label: "ساعت", value: data.due_time ?? "—", ltr: true },
          { label: "تکرار", value: data.recurrence_label },
          { label: "اولویت", value: data.priority_label },
          {
            label: "ساخته‌شده توسط",
            value: data.created_by?.name ?? "—",
          },
        ]}
      />

      <EditTaskForm task={data} />
    </div>
  );
}
