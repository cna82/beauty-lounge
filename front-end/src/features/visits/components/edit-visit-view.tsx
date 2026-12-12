"use client";

import { useParams } from "next/navigation";
import { FullPageLoader } from "@/components/full-page-loader";
import { PageHeader } from "@/components/page-header";
import { useVisit } from "../hooks";
import { VisitForm } from "./visit-form";

export function EditVisitView() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, isLoading, isError } = useVisit(id);

  if (isLoading) return <FullPageLoader />;
  if (isError || !data) {
    return <p className="text-sm text-destructive">خدمت موردنظر یافت نشد.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="ویرایش خدمت" description="ویرایش اطلاعات خدمت انجام‌شده" />
      <VisitForm visit={data} />
    </div>
  );
}
