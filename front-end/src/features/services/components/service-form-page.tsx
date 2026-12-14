"use client";

import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { useService } from "../hooks";
import { ServiceForm } from "./service-form";

export function ServiceFormPage() {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : 0;
  const { data, isLoading, isError } = useService(id);
  const isEdit = id > 0;

  if (isEdit && isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (isEdit && (isError || !data)) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumbs={[
            { label: "پنل مدیریت", href: "/admin" },
            { label: "سرویس‌ها", href: "/admin/services" },
            { label: "ویرایش" },
          ]}
          title="ویرایش سرویس"
        />
        <ErrorState title="سرویس یافت نشد" description="این سرویس وجود ندارد." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "سرویس‌ها", href: "/admin/services" },
          { label: isEdit ? (data?.name ?? "ویرایش") : "افزودن" },
        ]}
        title={isEdit ? "ویرایش سرویس" : "افزودن سرویس"}
        description={isEdit ? (data?.name ?? undefined) : "سرویس جدید را تعریف کنید."}
      />
      <ServiceForm service={data} />
    </div>
  );
}
