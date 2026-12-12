"use client";

import Link from "next/link";
import { Pencil, UserCog } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { useExpertList } from "../hooks";
import type { ExpertListItem } from "../types";

export function ExpertsPanel() {
  const { data, isLoading, isError, refetch } = useExpertList();

  const columns: Column<ExpertListItem>[] = [
    {
      key: "name",
      header: "نام",
      render: (row) => <span className="font-medium">{row.name ?? "-"}</span>,
    },
    { key: "phone", header: "شماره موبایل", render: (row) => <span dir="ltr">{row.phone}</span> },
    {
      key: "actions",
      header: "",
      className: "w-16",
      render: (row) => (
        <Link
          href={`/admin/experts/${row.id}/edit`}
          aria-label="ویرایش"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <Pencil className="size-4" />
        </Link>
      ),
    },
  ];

  const isEmpty = !isLoading && !isError && (data ?? []).length === 0;

  return (
    <div className="space-y-6">
      <PageHeader title="کارشناسان" description="پروفایل کارشناسان و سرویس‌های تخصصی هر کدام" />

      {isEmpty ? (
        <EmptyState
          icon={UserCog}
          title="کارشناسی ثبت نشده است"
          description="برای افزودن کارشناس، از بخش کاربران یک کاربر با نقش «کارشناس» بسازید."
        />
      ) : (
        <DataTable
          columns={columns}
          rows={data ?? []}
          loading={isLoading}
          error={isError}
          onRetry={() => refetch()}
          rowKey={(row) => row.id}
          emptyMessage="کارشناسی یافت نشد."
        />
      )}
    </div>
  );
}
