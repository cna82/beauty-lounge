"use client";

import { PageHeader } from "@/components/page-header";
import { CustomerForm } from "./customer-form";

export function NewCustomerView() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "مشتریان", href: "/admin/customers" },
          { label: "افزودن" },
        ]}
        title="افزودن مشتری"
        description="پروندهٔ مشتری جدید را با اطلاعات هویتی و راه‌های تماس ثبت کنید."
      />
      <CustomerForm />
    </div>
  );
}
