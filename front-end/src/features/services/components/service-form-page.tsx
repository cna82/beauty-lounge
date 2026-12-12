"use client";

import { useParams } from "next/navigation";
import { FullPageLoader } from "@/components/full-page-loader";
import { PageHeader } from "@/components/page-header";
import { useService } from "../hooks";
import { ServiceForm } from "./service-form";

export function ServiceFormPage() {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : 0;
  const { data, isLoading, isError } = useService(id);

  if (id > 0 && isLoading) return <FullPageLoader />;
  if (id > 0 && (isError || !data)) {
    return <p className="text-sm text-destructive">سرویس موردنظر یافت نشد.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={id > 0 ? "ویرایش سرویس" : "افزودن سرویس"}
        description={id > 0 ? data?.name : "سرویس جدید را تعریف کنید"}
      />
      <ServiceForm service={data} />
    </div>
  );
}
