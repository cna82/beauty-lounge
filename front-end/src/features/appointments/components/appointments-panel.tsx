"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Plus, SlidersHorizontal, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { NativeSelect } from "@/components/native-select";
import { SearchInput } from "@/components/list/search-input";
import { ActiveFilters, FilterField, FilterPanel } from "@/components/list/filter-panel";
import { DataTable, type Column } from "@/components/data-table";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usePersonnelList } from "@/features/personnel/hooks";
import { useServiceLines } from "@/features/services/hooks";
import { formatJalaliShort, formatToman } from "@/lib/format";
import { toPersianDigits } from "@/lib/digits";
import { useAppointments } from "../hooks";
import type { Appointment, AppointmentStatus, BookingSource } from "../types";

const STATUS_VARIANTS: Record<AppointmentStatus, "success" | "info" | "muted" | "destructive"> = {
  booked: "success",
  completed: "info",
  cancelled: "muted",
  no_show: "destructive",
};

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  booked: "رزرو شده",
  completed: "تکمیل شده",
  cancelled: "لغو شده",
  no_show: "عدم حضور",
};

export function AppointmentsPanel() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AppointmentStatus | "">("");
  const [source, setSource] = useState<BookingSource | "">("");
  const [lineId, setLineId] = useState(0);
  const [operatorId, setOperatorId] = useState(0);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sort, setSort] = useState<{ by: string; dir: "asc" | "desc" } | null>(null);

  const debouncedSearch = useDebouncedValue(search, 350);
  const { data: lines } = useServiceLines();
  const { data: personnelData } = usePersonnelList({ per_page: 100, sort_by: "name" });

  const { data, isLoading, isError, refetch } = useAppointments({
    page,
    per_page: 10,
    search: debouncedSearch || undefined,
    status: status || undefined,
    booking_source: source || undefined,
    service_line_id: lineId || undefined,
    operator_id: operatorId || undefined,
    from: from || undefined,
    to: to || undefined,
    sort_by: sort?.by,
    sort_dir: sort?.dir,
  });

  function resetToFirstPage() {
    setPage(1);
  }

  function clearFilters() {
    setStatus("");
    setSource("");
    setLineId(0);
    setOperatorId(0);
    setFrom("");
    setTo("");
    resetToFirstPage();
  }

  const activeFilters = [
    status
      ? {
          key: "status",
          label: `وضعیت: ${STATUS_LABELS[status]}`,
          onClear: () => {
            setStatus("");
            resetToFirstPage();
          },
        }
      : null,
    source
      ? {
          key: "source",
          label: `منبع: ${source === "customer" ? "رزرو آنلاین" : "ثبت پرسنل"}`,
          onClear: () => {
            setSource("");
            resetToFirstPage();
          },
        }
      : null,
    lineId
      ? {
          key: "line",
          label: `خط: ${(lines ?? []).find((line) => line.id === lineId)?.name ?? lineId}`,
          onClear: () => {
            setLineId(0);
            resetToFirstPage();
          },
        }
      : null,
    operatorId
      ? {
          key: "operator",
          label: `اپراتور: ${
            (personnelData?.data ?? []).find((person) => person.id === operatorId)?.full_name ??
            operatorId
          }`,
          onClear: () => {
            setOperatorId(0);
            resetToFirstPage();
          },
        }
      : null,
    from || to
      ? {
          key: "range",
          label: "بازه تاریخ",
          onClear: () => {
            setFrom("");
            setTo("");
            resetToFirstPage();
          },
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const columns: Column<Appointment>[] = [
    {
      key: "date",
      header: "تاریخ و ساعت",
      sortKey: "appointment_date",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">{formatJalaliShort(row.appointment_date)}</span>
          <span className="text-caption text-muted-foreground tabular">
            {toPersianDigits(row.start_time)} تا {toPersianDigits(row.end_time)}
          </span>
        </div>
      ),
    },
    {
      key: "customer",
      header: "مشتری",
      cardRole: "title",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">{row.customer?.full_name ?? "—"}</span>
          <span className="text-caption text-muted-foreground tabular">
            پرونده {row.customer?.file_number ?? "—"}
          </span>
        </div>
      ),
    },
    {
      key: "services",
      header: "خدمات",
      render: (row) =>
        row.services.length > 0 ? (
          <div className="flex max-w-64 flex-wrap gap-1">
            {row.services.map((service) => (
              <Badge key={service.id} variant="muted">
                {service.name}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "line",
      header: "خط خدمت",
      hideOnTablet: true,
      render: (row) => row.service_line?.name ?? "—",
    },
    {
      key: "operator",
      header: "اپراتور",
      render: (row) =>
        row.operator ? (
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="size-3.5 text-muted-foreground" aria-hidden="true" />
            {row.operator.full_name}
          </span>
        ) : (
          <Badge variant="warning">تخصیص نیافته</Badge>
        ),
    },
    {
      key: "status",
      header: "وضعیت",
      sortKey: "status",
      render: (row) => (
        <Badge variant={STATUS_VARIANTS[row.status] ?? "muted"}>
          {row.status_label ?? STATUS_LABELS[row.status] ?? row.status}
        </Badge>
      ),
    },
    {
      key: "source",
      header: "منبع",
      render: (row) => (
        <Badge variant={row.booking_source === "customer" ? "info" : "outline"}>
          {row.booking_source === "customer" ? "رزرو آنلاین" : "ثبت پرسنل"}
        </Badge>
      ),
    },
    {
      key: "amount",
      header: "مبلغ",
      sortKey: "total_amount",
      hideOnTablet: true,
      render: (row) => (
        <div className="flex flex-col gap-0.5 text-caption">
          <span className="tabular">{formatToman(row.total_amount)}</span>
          <span className="text-muted-foreground tabular">
            قابل پرداخت: {formatToman(row.payable_amount)}
          </span>
        </div>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-16",
      render: (row) => (
        <Link
          href={`/admin/appointments/${row.id}`}
          aria-label="مشاهده جزئیات نوبت"
          onClick={(event) => event.stopPropagation()}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <Eye className="size-4" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "نوبت‌دهی" }]}
        title="نوبت‌دهی"
        description="مدیریت نوبت‌های کلینیک، تخصیص اپراتور، جابه‌جایی، تکمیل و لغو"
        actions={
          <Link href="/admin/appointments/new" className={buttonVariants({ variant: "brand" })}>
            <Plus className="size-4" />
            نوبت جدید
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
        title="فهرست نوبت‌ها"
        toolbar={
          <>
            <SearchInput
              value={search}
              onValueChange={(value) => {
                setSearch(value);
                resetToFirstPage();
              }}
              placeholder="جست‌وجو در نام مشتری یا شماره پرونده..."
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
        onRowClick={(row) => router.push(`/admin/appointments/${row.id}`)}
        emptyMessage="نوبتی یافت نشد."
      />

      {showAdvanced ? (
        <FilterPanel open>
          <FilterField label="وضعیت">
            <NativeSelect
              aria-label="فیلتر وضعیت"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AppointmentStatus | "");
                resetToFirstPage();
              }}
            >
              <option value="">همه وضعیت‌ها</option>
              {(Object.keys(STATUS_LABELS) as AppointmentStatus[]).map((key) => (
                <option key={key} value={key}>
                  {STATUS_LABELS[key]}
                </option>
              ))}
            </NativeSelect>
          </FilterField>
          <FilterField label="منبع رزرو">
            <NativeSelect
              aria-label="فیلتر منبع رزرو"
              value={source}
              onChange={(event) => {
                setSource(event.target.value as BookingSource | "");
                resetToFirstPage();
              }}
            >
              <option value="">همه منابع</option>
              <option value="customer">رزرو آنلاین</option>
              <option value="admin">ثبت پرسنل</option>
            </NativeSelect>
          </FilterField>
          <FilterField label="خط خدمت">
            <NativeSelect
              aria-label="فیلتر خط خدمت"
              value={lineId}
              onChange={(event) => {
                setLineId(Number(event.target.value));
                resetToFirstPage();
              }}
            >
              <option value={0}>همه خطوط</option>
              {(lines ?? []).map((line) => (
                <option key={line.id} value={line.id}>
                  {line.name}
                </option>
              ))}
            </NativeSelect>
          </FilterField>
          <FilterField label="اپراتور">
            <NativeSelect
              aria-label="فیلتر اپراتور"
              value={operatorId}
              onChange={(event) => {
                setOperatorId(Number(event.target.value));
                resetToFirstPage();
              }}
            >
              <option value={0}>همه اپراتورها</option>
              {(personnelData?.data ?? []).map((person) => (
                <option key={person.id} value={person.id}>
                  {person.full_name}
                </option>
              ))}
            </NativeSelect>
          </FilterField>
          <FilterField label="از تاریخ">
            <JalaliDatePicker
              value={from}
              onChange={(value) => {
                setFrom(value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <FilterField label="تا تاریخ">
            <JalaliDatePicker
              value={to}
              onChange={(value) => {
                setTo(value);
                resetToFirstPage();
              }}
            />
          </FilterField>
          <div className="flex items-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground"
            >
              پاک کردن فیلترها
            </Button>
          </div>
        </FilterPanel>
      ) : null}

      <ActiveFilters filters={activeFilters} onClearAll={clearFilters} />

      {data ? (
        <Pagination
          currentPage={data.meta.current_page}
          lastPage={data.meta.last_page}
          total={data.meta.total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
