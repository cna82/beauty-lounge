"use client";

import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { formatJalaliDate } from "@/lib/format";
import { RecordSummary } from "@/components/record-summary";
import { roleLabel } from "@/features/users/types";
import { useUser } from "../hooks";
import { UserForm } from "./user-form";

export function UserFormPage() {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : 0;
  const { data, isLoading, isError } = useUser(id);
  const isEdit = id > 0;

  if (isEdit && isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (isEdit && (isError || !data)) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumbs={[
            { label: "پنل مدیریت", href: "/admin" },
            { label: "کاربران", href: "/admin/users" },
            { label: "ویرایش" },
          ]}
          title="ویرایش کاربر"
        />
        <ErrorState title="کاربر یافت نشد" description="این کاربر وجود ندارد." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "کاربران", href: "/admin/users" },
          { label: isEdit ? (data?.name ?? "ویرایش") : "افزودن" },
        ]}
        title={isEdit ? "ویرایش کاربر" : "افزودن کاربر"}
        description={isEdit ? (data?.name ?? data?.phone) : "مدیر، کارشناس یا مشتری جدید بسازید."}
      />

      {isEdit && data ? (
        <RecordSummary
          items={[
            { label: "نام", value: data.name ?? "—" },
            { label: "شماره موبایل", value: data.phone, ltr: true },
            { label: "نقش", value: data.roles.map((role) => roleLabel(role)).join("، ") || "—" },
            {
              label: "تاریخ عضویت",
              value: data.created_at ? formatJalaliDate(data.created_at) : "—",
            },
          ]}
        />
      ) : null}

      <UserForm user={data} />
    </div>
  );
}
