"use client";

import { PageHeader } from "@/components/page-header";
import { AssignTaskForm } from "./task-form";

export function NewTaskView() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "وظایف روزانه", href: "/admin/tasks" },
          { label: "ارسال وظیفه" },
        ]}
        title="ارسال وظیفه"
        description="وظیفه را برای یک یا چند کارشناس تعریف کنید؛ سیستم آن را به کارشناس مربوطه تحویل می‌دهد."
      />
      <AssignTaskForm />
    </div>
  );
}
