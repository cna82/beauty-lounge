"use client";

import { useState } from "react";
import {
  CalendarCheck2,
  CalendarPlus,
  CheckCheck,
  Clock,
  Inbox,
  MailOpen,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SegmentedControl } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { SearchInput } from "@/components/list/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  useBookingRequests,
  useMarkAllBookingRequestsRead,
  useMarkBookingRequestRead,
  useUpdateBookingRequestStatus,
} from "../hooks";
import type { BookingStatus, InboxFilter } from "../types";

const statusOptions: Array<{ value: BookingStatus; label: string; icon: LucideIcon }> = [
  { value: "pending", label: "در انتظار", icon: Clock },
  { value: "confirmed", label: "تأیید شده", icon: CalendarCheck2 },
  { value: "cancelled", label: "لغو شده", icon: Inbox },
];

const statusBadge: Record<BookingStatus, "warning" | "success" | "muted"> = {
  pending: "warning",
  confirmed: "success",
  cancelled: "muted",
};

const statusLabel: Record<BookingStatus, string> = {
  pending: "در انتظار",
  confirmed: "تأیید شده",
  cancelled: "لغو شده",
};

export function BookingRequestsPanel() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading, isError, refetch } = useBookingRequests({
    page,
    per_page: 15,
    filter,
    status,
    search: debouncedSearch || undefined,
  });
  const markRead = useMarkBookingRequestRead();
  const markAll = useMarkAllBookingRequestsRead();
  const updateStatus = useUpdateBookingRequestStatus();

  const items = data?.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "درخواست‌های رزرو" }]}
        title="درخواست‌های رزرو"
        description="رزروهای ثبت‌شده از فرم نوبت‌دهی سایت عمومی"
        actions={
          <Button variant="outline" disabled={markAll.isPending} onClick={() => markAll.mutate()}>
            <CheckCheck className="size-4" />
            خواندن همه
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl<InboxFilter>
          ariaLabel="فیلتر وضعیت خواندن"
          value={filter}
          onValueChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: "همه", icon: Inbox },
            { value: "unread", label: "نخوانده", icon: MailOpen },
            { value: "read", label: "خوانده", icon: CheckCheck },
          ]}
        />

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as BookingStatus | "all");
            setPage(1);
          }}
        >
          <SelectTrigger size="sm" aria-label="فیلتر وضعیت رزرو">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه وضعیت‌ها</SelectItem>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                <option.icon className="size-4" aria-hidden="true" />
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="min-w-56 flex-1">
          <SearchInput
            value={search}
            onValueChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="جستجو در نام، تلفن یا خدمت…"
          />
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="بارگذاری ناموفق"
          description="دریافت درخواست‌های رزرو با مشکل مواجه شد."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              تلاش دوباره
            </Button>
          }
        />
      ) : isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title="درخواستی پیدا نشد"
          description={
            debouncedSearch
              ? "درخواستی با این جستجو یافت نشد. عبارت دیگری را امتحان کنید."
              : "درخواست‌های نوبت‌دهی سایت اینجا نمایش داده می‌شوند."
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((booking) => (
            <li
              key={booking.id}
              className={cn(
                "flex flex-wrap items-start gap-3 rounded-xl bg-card p-4 shadow-soft ring-1 transition-colors",
                booking.is_read
                  ? "ring-foreground/[0.07] dark:ring-foreground/10"
                  : "ring-primary/25",
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  booking.is_read
                    ? "bg-surface-2 text-muted-foreground"
                    : "bg-primary/10 text-primary",
                )}
              >
                <CalendarPlus className="size-[18px]" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-caption font-semibold text-foreground">{booking.name}</h3>
                  {booking.service_name ? (
                    <Badge variant="muted">{booking.service_name}</Badge>
                  ) : null}
                  <Badge variant={statusBadge[booking.status]}>{statusLabel[booking.status]}</Badge>
                  {!booking.is_read ? <Badge variant="info">جدید</Badge> : null}
                </div>

                {booking.notes ? (
                  <p className="mt-1.5 text-caption leading-6 text-muted-foreground">
                    {booking.notes}
                  </p>
                ) : null}

                <p className="mt-1 text-[0.6875rem] text-muted-foreground/80">
                  {booking.phone}
                  {booking.preferred_date_jalali
                    ? ` · ${booking.preferred_date_jalali}${
                        booking.preferred_time ? ` ساعت ${booking.preferred_time}` : ""
                      }`
                    : ""}
                  {booking.created_at_jalali ? ` · ثبت: ${booking.created_at_jalali}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!booking.is_read ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={markRead.isPending}
                    onClick={() => markRead.mutate(booking.id)}
                  >
                    خوانده شد
                  </Button>
                ) : null}
                <Select
                  value={booking.status}
                  onValueChange={(value) =>
                    updateStatus.mutate({
                      id: booking.id,
                      status: value as BookingStatus,
                    })
                  }
                >
                  <SelectTrigger size="sm" aria-label="تغییر وضعیت رزرو">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <option.icon className="size-4" aria-hidden="true" />
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && data.meta.last_page > 1 ? (
        <Pagination
          currentPage={data.meta.current_page}
          lastPage={data.meta.last_page}
          total={data.meta.total}
          onPageChange={setPage}
        />
      ) : null}

      {data ? (
        <p className="text-center text-[0.6875rem] text-muted-foreground">
          {formatNumber(data.meta.total)} درخواست
        </p>
      ) : null}
    </div>
  );
}
