"use client";

import { PageHeader } from "@/components/page-header";
import { VisitForm } from "./visit-form";

export function NewVisitView() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "خدمات انجام‌شده", href: "/admin/visits" },
          { label: "ثبت خدمت" },
        ]}
        title="ثبت خدمت"
        description="خدمت انجام‌شده را برای مشتری ثبت کنید."
      />
      <VisitForm />
    </div>
  );
}
