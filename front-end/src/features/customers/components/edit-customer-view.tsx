"use client";

import { useParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { RecordSummary } from "@/components/record-summary";
import { formatJalaliDate } from "@/lib/format";
import { useCustomer } from "../hooks";
import { CustomerForm } from "./customer-form";

export function EditCustomerView() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, isLoading, isError, refetch } = useCustomer(id);

  if (isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumbs={[
            { label: "پنل مدیریت", href: "/admin" },
            { label: "مشتریان", href: "/admin/customers" },
            { label: "ویرایش" },
          ]}
          title="ویرایش مشتری"
        />
        <ErrorState
          title="مشتری یافت نشد"
          description="این پرونده وجود ندارد یا دسترسی به آن ممکن نیست."
          action={
            <button className={buttonVariants({ variant: "outline" })} onClick={() => refetch()}>
              تلاش دوباره
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "مشتریان", href: "/admin/customers" },
          { label: data.full_name },
        ]}
        title="ویرایش مشتری"
        description={data.full_name}
      />

      <RecordSummary
        items={[
          { label: "شمارهٔ پرونده", value: data.file_number },
          { label: "کد ملی", value: data.national_id ?? "—", ltr: true },
          { label: "تلفن اصلی", value: data.phones[0]?.phone ?? "—", ltr: true },
          {
            label: "لاین‌ها",
            value: data.service_lines.map((line) => line.name).join("، ") || "—",
          },
          {
            label: "تاریخ تولد",
            value: data.birth_date ? formatJalaliDate(data.birth_date) : "—",
          },
          { label: "معرف", value: data.referrer ?? "—" },
          { label: "تعداد شماره‌ها", value: data.phones.length },
        ]}
      />

      <CustomerForm customer={data} />
    </div>
  );
}
