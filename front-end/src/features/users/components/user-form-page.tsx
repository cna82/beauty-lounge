"use client";

import { useParams } from "next/navigation";
import { FullPageLoader } from "@/components/full-page-loader";
import { PageHeader } from "@/components/page-header";
import { useUser } from "../hooks";
import { UserForm } from "./user-form";

export function UserFormPage() {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : 0;
  const { data, isLoading, isError } = useUser(id);

  if (id > 0 && isLoading) return <FullPageLoader />;
  if (id > 0 && (isError || !data)) {
    return <p className="text-sm text-destructive">کاربر موردنظر یافت نشد.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={id > 0 ? "ویرایش کاربر" : "افزودن کاربر"}
        description={id > 0 ? (data?.name ?? data?.phone) : "ساخت مدیر، کارشناس یا مشتری"}
      />
      <UserForm user={data} />
    </div>
  );
}
