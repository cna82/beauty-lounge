"use client";

import { useState } from "react";
import { CheckCheck, Inbox, MailOpen, MessageSquareText } from "lucide-react";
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
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  useContactMessages,
  useMarkAllContactMessagesRead,
  useMarkContactMessageRead,
} from "../hooks";
import type { InboxFilter } from "../types";

export function ContactMessagesPanel() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading, isError, refetch } = useContactMessages({
    page,
    per_page: 15,
    filter,
    search: debouncedSearch || undefined,
  });
  const markRead = useMarkContactMessageRead();
  const markAll = useMarkAllContactMessagesRead();

  const items = data?.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "پیام‌های تماس" }]}
        title="پیام‌های تماس"
        description="درخواست‌های ارسالی از فرم تماس سایت عمومی"
        actions={
          <Button variant="outline" disabled={markAll.isPending} onClick={() => markAll.mutate()}>
            <CheckCheck className="size-4" />
            خواندن همه
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl<InboxFilter>
          ariaLabel="فیلتر پیام‌های تماس"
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
        <div className="min-w-56 flex-1">
          <SearchInput
            value={search}
            onValueChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="جستجو در نام، تلفن یا موضوع…"
          />
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="بارگذاری ناموفق"
          description="دریافت پیام‌های تماس با مشکل مواجه شد."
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
          icon={MessageSquareText}
          title="پیامی پیدا نشد"
          description={
            debouncedSearch
              ? "پیامی با این جستجو یافت نشد. عبارت دیگری را امتحان کنید."
              : filter === "unread"
                ? "هیچ پیام خوانده‌نشده‌ای وجود ندارد."
                : "پیام‌های فرم تماس سایت اینجا نمایش داده می‌شوند."
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((message) => (
            <li
              key={message.id}
              className={cn(
                "flex flex-wrap items-start gap-3 rounded-xl bg-card p-4 shadow-soft ring-1 transition-colors",
                message.is_read
                  ? "ring-foreground/[0.07] dark:ring-foreground/10"
                  : "ring-primary/25",
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  message.is_read
                    ? "bg-surface-2 text-muted-foreground"
                    : "bg-primary/10 text-primary",
                )}
              >
                <MessageSquareText className="size-[18px]" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-caption font-semibold text-foreground">{message.name}</h3>
                  {message.subject ? <Badge variant="muted">{message.subject}</Badge> : null}
                  {!message.is_read ? <Badge variant="info">جدید</Badge> : null}
                </div>
                <p className="mt-1.5 text-caption leading-6 text-muted-foreground">
                  {message.message}
                </p>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground/80">
                  {message.phone}
                  {message.created_at_jalali ? ` · ${message.created_at_jalali}` : ""}
                </p>
              </div>

              {!message.is_read ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={markRead.isPending}
                  onClick={() => markRead.mutate(message.id)}
                >
                  خوانده شد
                </Button>
              ) : null}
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
          {formatNumber(data.meta.total)} پیام
        </p>
      ) : null}
    </div>
  );
}
