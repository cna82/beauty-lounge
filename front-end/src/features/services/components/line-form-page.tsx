"use client";

import { useParams } from "next/navigation";
import { FullPageLoader } from "@/components/full-page-loader";
import { PageHeader } from "@/components/page-header";
import { useServiceLines } from "../hooks";
import { LineForm } from "./line-form";

export function LineFormPage() {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : 0;
  const { data, isLoading } = useServiceLines();

  const line = id > 0 ? (data ?? []).find((item) => item.id === id) : undefined;

  if (id > 0 && isLoading) return <FullPageLoader />;
  if (id > 0 && !line) {
    return <p className="text-sm text-destructive">لاین موردنظر یافت نشد.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={id > 0 ? "ویرایش لاین" : "افزودن لاین"}
        description={id > 0 ? line?.name : "لاین جدید خدمات"}
      />
      <LineForm line={line} />
    </div>
  );
}
