"use client";

import { useState } from "react";
import { Filter, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type Column } from "@/components/data-table";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useServiceLines } from "@/features/services/hooks";
import { useCustomers, useDeleteCustomer } from "../hooks";
import type { Customer } from "../types";
import { CustomerFormDialog } from "./customer-form-dialog";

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

  const { data: lines } = useServiceLines();
  const { data, isLoading } = useCustomers({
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
  });
  const remove = useDeleteCustomer();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);

  function resetToFirstPage() {
    setPage(1);
  }

  const columns: Column<Customer>[] = [
    {
      key: "file_number",
      header: "پرونده",
      render: (row) => <span className="font-medium">{row.file_number}</span>,
    },
    {
      key: "name",
      header: "نام و نام خانوادگی",
      render: (row) => row.full_name,
    },
    {
      key: "national_id",
      header: "کد ملی",
      render: (row) => <span dir="ltr">{row.national_id ?? "-"}</span>,
    },
    {
      key: "line",
      header: "لاین",
      render: (row) => <Badge variant="secondary">{row.service_line?.name ?? "-"}</Badge>,
    },
    {
      key: "phone",
      header: "تلفن",
      render: (row) => <span dir="ltr">{row.phones[0]?.phone ?? "-"}</span>,
    },
    {
      key: "referrer",
      header: "معرف",
      render: (row) => <span className="text-muted-foreground">{row.referrer ?? "-"}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="ویرایش"
            onClick={() => {
              setEditing(row);
              setDialogOpen(true);
            }}
          >
            <Pencil className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="حذف" onClick={() => setDeleting(row)}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="مشتریان" description="مدیریت پروندهٔ مشتریان و اطلاعات تماس" />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetToFirstPage();
              }}
              placeholder="جستجو در نام، کد ملی، پرونده، تلفن، معرف…"
              className="pe-9"
            />
          </div>
          <Button variant="outline" onClick={() => setShowAdvanced((value) => !value)}>
            <Filter className="size-4" />
            جستجوی پیشرفته
          </Button>
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="size-4" />
            افزودن مشتری
          </Button>
        </div>

        {showAdvanced ? (
          <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>لاین</Label>
              <NativeSelect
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
            </div>
            <div className="space-y-2">
              <Label>شمارهٔ پرونده</Label>
              <Input
                inputMode="numeric"
                value={fileNumber}
                onChange={(event) => {
                  setFileNumber(event.target.value);
                  resetToFirstPage();
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>کد ملی</Label>
              <Input
                inputMode="numeric"
                dir="ltr"
                value={nationalId}
                onChange={(event) => {
                  setNationalId(event.target.value);
                  resetToFirstPage();
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>تلفن</Label>
              <Input
                dir="ltr"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  resetToFirstPage();
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>معرف</Label>
              <Input
                value={referrer}
                onChange={(event) => {
                  setReferrer(event.target.value);
                  resetToFirstPage();
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>تولد از</Label>
              <JalaliDatePicker
                value={birthFrom}
                onChange={(value) => {
                  setBirthFrom(value);
                  resetToFirstPage();
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>تولد تا</Label>
              <JalaliDatePicker
                value={birthTo}
                onChange={(value) => {
                  setBirthTo(value);
                  resetToFirstPage();
                }}
              />
            </div>
          </div>
        ) : null}

        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          loading={isLoading}
          rowKey={(row) => row.id}
          emptyMessage="مشتری‌ای یافت نشد."
        />

        {data ? (
          <Pagination
            currentPage={data.meta.current_page}
            lastPage={data.meta.last_page}
            total={data.meta.total}
            onPageChange={setPage}
          />
        ) : null}
      </div>

      <CustomerFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        customer={editing}
        lines={lines ?? []}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="حذف مشتری"
        description={`آیا از حذف «${deleting?.full_name ?? ""}» مطمئن هستید؟`}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
