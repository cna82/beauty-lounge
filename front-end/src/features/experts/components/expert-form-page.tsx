"use client";

import { useParams } from "next/navigation";
import { FullPageLoader } from "@/components/full-page-loader";
import { PageHeader } from "@/components/page-header";
import { useServiceLines, useServices } from "@/features/services/hooks";
import { useExpert } from "../hooks";
import { ExpertForm } from "./expert-form";

export function ExpertFormPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const { data: expert, isLoading, isError } = useExpert(id);
  const { data: lines } = useServiceLines();
  const { data: services } = useServices({ per_page: 100 });

  if (isLoading) return <FullPageLoader />;
  if (isError || !expert) {
    return <p className="text-sm text-destructive">کارشناس موردنظر یافت نشد.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="مدیریت کارشناس" description={expert.name ?? expert.phone} />
      <ExpertForm expert={expert} lines={lines ?? []} services={services?.data ?? []} />
    </div>
  );
}
