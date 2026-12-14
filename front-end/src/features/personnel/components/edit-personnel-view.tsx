"use client";

import { useParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { RecordSummary } from "@/components/record-summary";
import { formatJalaliDate, formatToman } from "@/lib/format";
import { usePersonnel } from "../hooks";
import { personnelTypeMeta } from "../personnel-types";
import { PersonnelForm } from "./personnel-form";

export function EditPersonnelView() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, isLoading, isError, refetch } = usePersonnel(id);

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
            { label: "پرسنل", href: "/admin/personnel" },
            { label: "ویرایش" },
          ]}
          title="ویرایش پرسنل"
        />
        <ErrorState
          title="پرسنل یافت نشد"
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

  const meta = personnelTypeMeta(data.type);
  const Icon = meta.icon;

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "پرسنل", href: "/admin/personnel" },
          { label: data.full_name },
        ]}
        title="ویرایش پرسنل"
        description={
          <span className="inline-flex items-center gap-2">
            {data.full_name}
            <Badge variant={meta.tone} className="gap-1">
              <Icon className="size-3.5" />
              {meta.label}
            </Badge>
          </span>
        }
      />

      <RecordSummary
        items={[
          { label: "کد ملی", value: data.national_id, ltr: true },
          { label: "تلفن اصلی", value: data.phones[0]?.phone ?? "—", ltr: true },
          {
            label: "تاریخ شروع کار",
            value: data.start_date ? formatJalaliDate(data.start_date) : "—",
          },
          {
            label: "تاریخ پایان قرارداد",
            value: data.end_date ? formatJalaliDate(data.end_date) : "—",
          },
          { label: "جمع کل حقوق", value: formatToman(data.salary.total_salary) },
          { label: "ضامن", value: data.guarantor?.full_name ?? "—" },
        ]}
      />

      <PersonnelForm personnel={data} />
    </div>
  );
}
