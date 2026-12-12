"use client";

import { useParams } from "next/navigation";
import { FullPageLoader } from "@/components/full-page-loader";
import { PageHeader } from "@/components/page-header";
import { useCustomer } from "../hooks";
import { CustomerForm } from "./customer-form";

export function EditCustomerView() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, isLoading, isError } = useCustomer(id);

  if (isLoading) return <FullPageLoader />;
  if (isError || !data) {
    return <p className="text-sm text-destructive">مشتری موردنظر یافت نشد.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="ویرایش مشتری" description={`${data.file_number} — ${data.full_name}`} />
      <CustomerForm customer={data} />
    </div>
  );
}
