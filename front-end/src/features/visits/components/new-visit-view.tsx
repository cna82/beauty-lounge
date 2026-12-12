"use client";

import { PageHeader } from "@/components/page-header";
import { VisitForm } from "./visit-form";

export function NewVisitView() {
  return (
    <div className="space-y-6">
      <PageHeader title="ثبت خدمت" description="ثبت خدمت انجام‌شده برای مشتری" />
      <VisitForm />
    </div>
  );
}
