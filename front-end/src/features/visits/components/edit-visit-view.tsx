"use client";

import { useParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { RecordSummary } from "@/components/record-summary";
import { formatJalaliDateTime, formatToman } from "@/lib/format";
import { useVisit } from "../hooks";
import { VisitForm } from "./visit-form";

export function EditVisitView() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, isLoading, isError, refetch } = useVisit(id);

  if (isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumbs={[
            { label: "پنل مدیریت", href: "/admin" },
            { label: "خدمات انجام‌شده", href: "/admin/visits" },
            { label: "ویرایش" },
          ]}
          title="ویرایش خدمت"
        />
        <ErrorState
          title="خدمت یافت نشد"
          description="این رکورد وجود ندارد یا دسترسی به آن ممکن نیست."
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
          { label: "خدمات انجام‌شده", href: "/admin/visits" },
          { label: data.service?.name ?? "خدمت" },
        ]}
        title="ویرایش خدمت"
        description={data.customer ? `${data.customer.full_name}` : undefined}
      />

      <RecordSummary
        items={[
          { label: "مشتری", value: data.customer?.full_name ?? "—" },
          { label: "شمارهٔ پرونده", value: data.customer?.file_number ?? "—" },
          { label: "خدمت", value: data.service?.name ?? "—" },
          { label: "کارشناس", value: data.expert?.name ?? "—" },
          { label: "مبلغ", value: formatToman(data.price) },
          { label: "هزینهٔ مصرفی", value: formatToman(data.material_cost) },
          { label: "سود", value: formatToman(data.profit) },
          { label: "زمان انجام", value: formatJalaliDateTime(data.performed_at) },
          { label: "لاین", value: data.service_line?.name ?? "—" },
        ]}
      />

      <VisitForm visit={data} />
    </div>
  );
}
