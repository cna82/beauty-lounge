"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect } from "@/components/native-select";
import { SearchInput } from "@/components/list/search-input";
import { ActiveFilters, FilterField, FilterPanel } from "@/components/list/filter-panel";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useServiceLines } from "@/features/services/hooks";
import { useCustomers, useDeleteCustomer } from "../hooks";
import type { Customer } from "../types";

export function CustomersPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [lineId, setLineId] = useState(0);
  const [fileNumber, setFileNumber] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [referrer, setReferrer] = useState("");
  const [birthFrom, setBirthFrom] = useState("");
  const [birthTo, setBirthTo] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 350);
  const [sort, setSort] = useState<{ by: string; dir: "asc" | "desc" } | null>(null);

  const { data: lines } = useServiceLines();
  const { data, isLoading, isError, refetch } = useCustomers({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    service_line_id: lineId || undefined,
    file_number: fileNumber ? Number(fileNumber) : undefined,
    national_id: nationalId || undefined,
    phone: phone || undefined,
    referrer: referrer || undefined,
    birth_date_from: birthFrom || undefined,
    birth_date_to: birthTo || undefined,
    sort_by: sort?.by,
    sort_dir: sort?.dir,
  });
  const remove = useDeleteCustomer();

  const [deleting, setDeleting] = useState<Customer | null>(null);

  function resetToFirstPage() {
    setPage(1);
  }

  function clearAdvanced() {
    setLineId(0);
    setFileNumber("");
    setNationalId("");
    setPhone("");
    setReferrer("");
    setBirthFrom("");
    setBirthTo("");
    resetToFirstPage();
  }

  const activeFilters = [
    lineId
      ? {
          key: "line",
          label: `لاین: ${(lines ?? []).find((line) => line.id === lineId)?.name ?? lineId}`,
          onClear: () => {
            setLineId(0);
            resetToFirstPage();
          },
        }
      : null,
    fileNumber
      ? {
          key: "file",
          label: `پرونده: ${fileNumber}`,
          onClear: () => {
            setFileNumber("");
            resetToFirstPage();
          },
        }
      : null,
    nationalId
      ? {
          key: "national",
          label: `کد ملی: ${nationalId}`,
          onClear: () => {
            setNationalId("");
            resetToFirstPage();
          },
        }
      : null,
    phone
      ? {
          key: "phone",
          label: `تلفن: ${phone}`,
          onClear: () => {
            setPhone("");
            resetToFirstPage();
          },
        }
      : null,
    referrer
      ? {
          key: "referrer",
          label: `معرف: ${referrer}`,
          onClear: () => {
            setReferrer("");
            resetToFirstPage();
          },
        }
      : null,
    birthFrom || birthTo
      ? {
          key: "birth",
          label: "بازهٔ تولد",
          onClear: () => {
            setBirthFrom("");
            setBirthTo("");
            resetToFirstPage();
          },
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const columns: Column<Customer>[] = [
    {
      key: "file_number",
      header: "پرونده",
      sortKey: "file_number",
      render: (row) => (
        <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground tabular">
          {row.file_number}
        </span>
      ),
    },
    {
      key: "name",
      header: "نام و نام خانوادگی",
      sortKey: "name",
      cardRole: "title",
      render: (row) => <span className="font-medium">{row.full_name}</span>,
    },
    {
      key: "national_id",
      header: "کد ملی",
      sortKey: "national_id",
      render: (row) => (
        <bdi dir="ltr" className="text-muted-foreground tabular">
          {row.national_id ?? "—"}
        </bdi>
      ),
    },
    {
      key: "line",
      header: "لاین‌ها",
      render: (row) => {
        const lines = row.service_lines ?? [];

        if (!lines.length) {
          return <span className="text-muted-foreground">—</span>;
        }

        return (
          <div className="flex flex-wrap gap-1">
            {lines.slice(0, 2).map((line) => (
              <Badge key={line.id} variant="muted">
                {line.name}
              </Badge>
            ))}
            {lines.length > 2 ? <Badge variant="muted">+{lines.length - 2}</Badge> : null}
          </div>
        );
      },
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
      key: "referrer",
      header: "معرف",
      hideOnTablet: true,
      render: (row) => <span className="text-muted-foreground">{row.referrer ?? "—"}</span>,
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
                  href={`/admin/customers/${row.id}/edit`}
                  aria-label="ویرایش مشتری"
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
                  aria-label="حذف مشتری"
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
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "مشتریان" }]}
        title="مشتریان"
        description="مدیریت پروندهٔ مشتریان و اطلاعات تماس"
        actions={
          <Link href="/admin/customers/new" className={buttonVariants({ variant: "brand" })}>
            <Plus className="size-4" />
            افزودن مشتری
          </Link>
        }
      />

      <DataTable
        densityToggle
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          resetToFirstPage();
        }}
        title="فهرست مشتریان"
        toolbar={
          <>
            <SearchInput
              value={search}
              onValueChange={(value) => {
                setSearch(value);
                resetToFirstPage();
              }}
              placeholder="جستجو در نام، کد ملی، پرونده، تلفن، معرف…"
            />
            <Button
              variant={showAdvanced ? "secondary" : "outline"}
              onClick={() => setShowAdvanced((value) => !value)}
              aria-expanded={showAdvanced}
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
        emptyMessage="مشتری‌ای یافت نشد."
      />

      {showAdvanced ? (
        <FilterPanel open>
          <FilterField label="لاین">
            <NativeSelect
              aria-label="فیلتر لاین"
              value={lineId}
              onChange={(event) => {
                setLineId(Number(event.target.value));
                resetToFirstPage();
              }}
            >
              <option value={0}>همهٔ لاین‌ها</option>
              {(lines ?? []).map((line) => (
                <option key={line.id} value={line.id}>
                  {line.name}
                </option>
              ))}
            </NativeSelect>
          </FilterField>
          <FilterField label="شمارهٔ پرونده" htmlFor="f-file">
            <Input
              id="f-file"
              inputMode="numeric"
              value={fileNumber}
              onChange={(event) => {
                setFileNumber(event.target.value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <FilterField label="کد ملی" htmlFor="f-national">
            <Input
              id="f-national"
              inputMode="numeric"
              dir="ltr"
              value={nationalId}
              onChange={(event) => {
                setNationalId(event.target.value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <FilterField label="تلفن" htmlFor="f-phone">
            <Input
              id="f-phone"
              dir="ltr"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <FilterField label="معرف" htmlFor="f-referrer">
            <Input
              id="f-referrer"
              value={referrer}
              onChange={(event) => {
                setReferrer(event.target.value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <FilterField label="تولد از">
            <JalaliDatePicker
              value={birthFrom}
              onChange={(value) => {
                setBirthFrom(value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <FilterField label="تولد تا">
            <JalaliDatePicker
              value={birthTo}
              onChange={(value) => {
                setBirthTo(value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <div className="flex items-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAdvanced}
              className="text-muted-foreground"
            >
              پاک کردن فیلترها
            </Button>
          </div>
        </FilterPanel>
      ) : null}

      <ActiveFilters filters={activeFilters} onClearAll={clearAdvanced} />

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
        title="حذف مشتری"
        description={`آیا از حذف «${deleting?.full_name ?? ""}» مطمئن هستید؟ این عمل بازگشت‌پذیر نیست.`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
