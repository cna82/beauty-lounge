"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownAZ, ArrowUpAZ, Pencil, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect } from "@/components/native-select";
import { SearchInput } from "@/components/list/search-input";
import { ActiveFilters, FilterField, FilterPanel } from "@/components/list/filter-panel";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { formatJalaliDate, formatToman } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeletePersonnel, usePersonnelList } from "../hooks";
import { PERSONNEL_TYPES, personnelTypeMeta } from "../personnel-types";
import type { Personnel, PersonnelListParams, PersonnelType } from "../types";

type SortBy = NonNullable<PersonnelListParams["sort_by"]>;

export function PersonnelPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<PersonnelType | "">("");
  const [sortBy, setSortBy] = useState<SortBy>("type");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [showFilters, setShowFilters] = useState(false);
  const [deleting, setDeleting] = useState<Personnel | null>(null);

  const debouncedSearch = useDebouncedValue(search, 350);

  const { data, isLoading, isError, refetch } = usePersonnelList({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    type: type || undefined,
    sort_by: sortBy,
    sort_dir: sortDir,
  });
  const remove = useDeletePersonnel();

  const resetToFirstPage = () => setPage(1);

  const activeFilters = [
    type
      ? {
          key: "type",
          label: `نوع: ${personnelTypeMeta(type).label}`,
          onClear: () => {
            setType("");
            resetToFirstPage();
          },
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const columns: Column<Personnel>[] = [
    {
      key: "name",
      header: "نام و نام خانوادگی",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.full_name}</span>,
    },
    {
      key: "type",
      header: "نوع",
      render: (row) => {
        const meta = personnelTypeMeta(row.type);
        const Icon = meta.icon;
        return (
          <Badge variant={meta.tone} className="gap-1">
            <Icon className="size-3.5" />
            {meta.label}
          </Badge>
        );
      },
    },
    {
      key: "national_id",
      header: "کد ملی",
      render: (row) => (
        <bdi dir="ltr" className="text-muted-foreground tabular">
          {row.national_id}
        </bdi>
      ),
    },
    {
      key: "phone",
      header: "تلفن",
      render: (row) => (
        <bdi dir="ltr" className="tabular">
          {row.phones[0]?.phone ?? "—"}
        </bdi>
      ),
    },
    {
      key: "start_date",
      header: "شروع کار",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">
          {row.start_date ? formatJalaliDate(row.start_date, { dateStyle: "short" }) : "—"}
        </span>
      ),
    },
    {
      key: "end_date",
      header: "پایان قرارداد",
      hideOnTablet: true,
      render: (row) => (
        <span className="text-muted-foreground tabular">
          {row.end_date ? formatJalaliDate(row.end_date, { dateStyle: "short" }) : "—"}
        </span>
      ),
    },
    {
      key: "total_salary",
      header: "جمع کل حقوق",
      render: (row) => (
        <span className="font-medium tabular">{formatToman(row.salary.total_salary)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (row) => (
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/admin/personnel/${row.id}/edit`}
                  aria-label="ویرایش پرسنل"
                  className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                />
              }
            >
              <Pencil className="size-4" />
            </TooltipTrigger>
            <TooltipContent>ویرایش</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="حذف پرسنل"
                  onClick={() => setDeleting(row)}
                />
              }
            >
              <Trash2 className="size-4 text-destructive" />
            </TooltipTrigger>
            <TooltipContent>حذف</TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "پرسنل" }]}
        title="پرسنل"
        description="مدیریت منشی‌ها، اوپراتورها، پزشکان و کارشناسان"
        actions={
          <Link href="/admin/personnel/new" className={buttonVariants({ variant: "brand" })}>
            <Plus className="size-4" />
            افزودن پرسنل
          </Link>
        }
      />

      <DataTable
        densityToggle
        title="فهرست پرسنل"
        toolbar={
          <>
            <SearchInput
              value={search}
              onValueChange={(value) => {
                setSearch(value);
                resetToFirstPage();
              }}
              placeholder="جستجو در نام، کد ملی یا تلفن…"
            />
            <Button
              variant={showFilters ? "secondary" : "outline"}
              onClick={() => setShowFilters((value) => !value)}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal className="size-4" />
              فیلترها
              {activeFilters.length ? (
                <Badge variant="default" className="ms-0.5 h-5 px-1.5">
                  {activeFilters.length}
                </Badge>
              ) : null}
            </Button>
          </>
        }
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        rowKey={(row) => row.id}
        emptyMessage="پرسنلی یافت نشد."
      />

      {showFilters ? (
        <FilterPanel open>
          <FilterField label="نوع پرسنل">
            <NativeSelect
              aria-label="فیلتر نوع پرسنل"
              value={type}
              onChange={(event) => {
                setType(event.target.value as PersonnelType | "");
                resetToFirstPage();
              }}
            >
              <option value="">همهٔ انواع</option>
              {PERSONNEL_TYPES.map((meta) => (
                <option key={meta.value} value={meta.value}>
                  {meta.label}
                </option>
              ))}
            </NativeSelect>
          </FilterField>
          <FilterField label="مرتب‌سازی بر اساس">
            <NativeSelect
              aria-label="مرتب‌سازی بر اساس"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as SortBy);
                resetToFirstPage();
              }}
            >
              <option value="type">نوع پرسنل</option>
              <option value="name">نام</option>
              <option value="start_date">تاریخ شروع کار</option>
              <option value="end_date">تاریخ پایان قرارداد</option>
              <option value="created_at">تاریخ ثبت</option>
            </NativeSelect>
          </FilterField>
          <FilterField label="جهت مرتب‌سازی">
            <Button
              variant="outline"
              onClick={() => {
                setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
                resetToFirstPage();
              }}
              disabled={sortBy === "type"}
            >
              {sortDir === "asc" ? (
                <ArrowDownAZ className="size-4" />
              ) : (
                <ArrowUpAZ className="size-4" />
              )}
              {sortDir === "asc" ? "صعودی" : "نزولی"}
            </Button>
          </FilterField>
        </FilterPanel>
      ) : null}

      <ActiveFilters filters={activeFilters} onClearAll={() => setType("")} />

      {data ? (
        <Pagination
          currentPage={data.meta.current_page}
          lastPage={data.meta.last_page}
          total={data.meta.total}
          onPageChange={setPage}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف پرسنل"
        description={`آیا از حذف «${deleting?.full_name ?? ""}» مطمئن هستید؟ این عمل بازگشت‌پذیر است (حذف نرم).`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
