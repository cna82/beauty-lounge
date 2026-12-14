"use client";

import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { useServiceLines } from "../hooks";
import { LineForm } from "./line-form";

export function LineFormPage() {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : 0;
  const { data, isLoading } = useServiceLines();
  const isEdit = id > 0;

  const line = isEdit ? (data ?? []).find((item) => item.id === id) : undefined;

  if (isEdit && isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (isEdit && !line) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumbs={[
            { label: "پنل مدیریت", href: "/admin" },
            { label: "سرویس‌ها", href: "/admin/services" },
            { label: "ویرایش" },
          ]}
          title="ویرایش لاین"
        />
        <ErrorState title="لاین یافت نشد" description="این لاین وجود ندارد." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "سرویس‌ها", href: "/admin/services" },
          { label: isEdit ? (line?.name ?? "ویرایش") : "افزودن" },
        ]}
        title={isEdit ? "ویرایش لاین" : "افزودن لاین"}
        description={isEdit ? (line?.name ?? undefined) : "لاین جدید خدمات را تعریف کنید."}
      />
      <LineForm line={line} />
    </div>
  );
}
