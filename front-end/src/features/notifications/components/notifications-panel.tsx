"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, MailOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SegmentedControl } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/pagination";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { formatJalaliDateTime, formatNumber } from "@/lib/format";
import { cn } from "cn";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "../hooks";
import type { NotificationFilter } from "../types";

export function NotificationsPanel() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<NotificationFilter>("all");

  const { data, isLoading, isError, refetch } = useNotifications({ page, per_page: 12, filter });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const items = data?.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "اعلان‌ها" }]}
        title="اعلان‌ها"
        description="اعلان‌های سیستمی مانند نزدیک‌شدن پایان قرارداد پرسنل"
        actions={
          <Button variant="outline" disabled={markAll.isPending} onClick={() => markAll.mutate()}>
            <CheckCheck className="size-4" />
            خواندن همه
          </Button>
        }
      />

      <SegmentedControl<NotificationFilter>
        ariaLabel="فیلتر اعلان‌ها"
        value={filter}
        onValueChange={(value) => {
          setFilter(value);
          setPage(1);
        }}
        options={[
          { value: "all", label: "همه", icon: Bell },
          { value: "unread", label: "نخوانده", icon: MailOpen },
        ]}
      />

      {isError ? (
        <ErrorState
          title="بارگذاری ناموفق"
          description="دریافت اعلان‌ها با مشکل مواجه شد."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              تلاش دوباره
            </Button>
          }
        />
      ) : isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="اعلانی وجود ندارد"
          description="اعلان‌های جدید دربارهٔ قرارداد پرسنل و رویدادهای مهم اینجا نمایش داده می‌شوند."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((notification) => (
            <li
              key={notification.id}
              className={cn(
                "flex flex-wrap items-start gap-3 rounded-xl bg-card p-4 shadow-soft ring-1 transition-colors",
                notification.read
                  ? "ring-foreground/[0.07] dark:ring-foreground/10"
                  : "ring-primary/25",
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  notification.read
                    ? "bg-surface-2 text-muted-foreground"
                    : "bg-primary/10 text-primary",
                )}
              >
                <Bell className="size-[18px]" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-caption font-semibold text-foreground">
                    {notification.title}
                  </h3>
                  {notification.type_label ? (
                    <Badge variant="muted">{notification.type_label}</Badge>
                  ) : null}
                  {!notification.read ? <Badge variant="info">جدید</Badge> : null}
                </div>
                <p className="mt-1 text-caption leading-6 text-muted-foreground">
                  {notification.body}
                </p>
                {notification.created_at ? (
                  <p className="mt-1 text-[0.6875rem] text-muted-foreground/80">
                    {formatJalaliDateTime(notification.created_at)}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-1">
                {notification.url ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (!notification.read) markRead.mutate(notification.id);
                      if (notification.url) router.push(notification.url);
                    }}
                  >
                    مشاهده
                  </Button>
                ) : null}
                {!notification.read ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={markRead.isPending}
                    onClick={() => markRead.mutate(notification.id)}
                  >
                    خوانده شد
                  </Button>
                ) : null}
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
          {formatNumber(data.meta.total)} اعلان
        </p>
      ) : null}
    </div>
  );
}
