"use client";

import { PageHeader } from "@/components/page-header";
import { CustomerForm } from "./customer-form";

export function NewCustomerView() {
  return (
    <div className="space-y-6">
      <PageHeader title="افزودن مشتری" description="ثبت پروندهٔ مشتری جدید" />
      <CustomerForm />
    </div>
  );
}
