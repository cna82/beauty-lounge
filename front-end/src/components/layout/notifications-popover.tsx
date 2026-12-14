"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { formatJalaliDateTime, formatNumber } from "@/lib/format";
import { cn } from "cn";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from "@/features/notifications/hooks";
import type { AppNotification } from "@/features/notifications/types";

/**
 * Top-bar notification bell. Polls for new notifications and surfaces a subtle
 * toast when the unread count grows.
 */
export function NotificationsPopover() {
  const router = useRouter();
  const { data: unread } = useUnreadCount();
  const { data, isLoading } = useNotifications({ per_page: 6, filter: "all" });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const count = unread ?? 0;
  const previousCount = useRef<number | null>(null);

  useEffect(() => {
    if (previousCount.current !== null && count > previousCount.current) {
      toast.info("اعلان جدیدی دارید.");
    }
    previousCount.current = count;
  }, [count]);

  function openNotification(notification: AppNotification) {
    if (!notification.read) {
      markRead.mutate(notification.id);
    }
    if (notification.url) {
      router.push(notification.url);
    }
  }

  const items = data?.data ?? [];

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="relative text-muted-foreground hover:text-foreground"
            aria-label={count > 0 ? `${formatNumber(count)} اعلان خوانده‌نشده` : "اعلان‌ها"}
          />
        }
      >
        <Bell className="size-4" aria-hidden="true" />
        {count > 0 ? (
          <span className="absolute -end-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[0.625rem] font-bold text-destructive-foreground tabular">
            {count > 99 ? "۹۹+" : formatNumber(count)}
          </span>
        ) : null}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[22rem] max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
          <PopoverTitle className="flex items-center gap-2">
            اعلان‌ها
            {count > 0 ? <Badge variant="destructive">{formatNumber(count)} جدید</Badge> : null}
          </PopoverTitle>
          <Button
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            disabled={count === 0 || markAll.isPending}
            onClick={() => markAll.mutate()}
          >
            <CheckCheck className="size-3.5" />
            خواندن همه
          </Button>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-2 p-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-surface-2 text-muted-foreground">
                <Bell className="size-5" aria-hidden="true" />
              </span>
              <PopoverDescription>اعلان جدیدی ندارید.</PopoverDescription>
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {items.map((notification) => (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => openNotification(notification)}
                    className={cn(
                      "flex w-full flex-col gap-1 px-4 py-3 text-start transition-colors outline-none hover:bg-accent focus-visible:bg-accent",
                      !notification.read && "bg-primary/[0.05]",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {!notification.read ? (
                        <span
                          className="size-2 shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="truncate text-caption font-semibold text-foreground">
                        {notification.title}
                      </span>
                    </span>
                    <span className="line-clamp-2 text-[0.75rem] leading-5 text-muted-foreground">
                      {notification.body}
                    </span>
                    {notification.created_at ? (
                      <span className="text-[0.6875rem] text-muted-foreground/80">
                        {formatJalaliDateTime(notification.created_at)}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-border/70 p-2">
          <Link
            href="/admin/notifications"
            className="block rounded-lg px-3 py-2 text-center text-caption font-medium text-primary transition-colors hover:bg-primary/10"
          >
            مشاهدهٔ همهٔ اعلان‌ها
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
