"use client";

import { PageHeader } from "@/components/page-header";
import { PersonnelForm } from "./personnel-form";

export function NewPersonnelView() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "پرسنل", href: "/admin/personnel" },
          { label: "افزودن" },
        ]}
        title="افزودن پرسنل"
        description="نوع پرسنل را انتخاب کنید و اطلاعات فردی، ضامن و حقوق را ثبت کنید."
      />
      <PersonnelForm />
    </div>
  );
}
