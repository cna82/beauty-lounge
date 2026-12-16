"use client";

import { useState } from "react";
import { CalendarClock, CheckCheck, Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { formatJalaliDate } from "@/lib/format";
import { useMyTasks, useUpdateMyTaskStatus } from "../hooks";
import { PRIORITY_TONES, STATUS_TONES, type Task } from "../types";

type Scope = "open" | "today" | "overdue" | "upcoming" | "all";

const SCOPES: { value: Scope; label: string }[] = [
  { value: "open", label: "باز" },
  { value: "today", label: "امروز" },
  { value: "overdue", label: "عقب‌افتاده" },
  { value: "upcoming", label: "پیش‌رو" },
  { value: "all", label: "همه" },
];

/** The expert's own task list: what the manager assigned, ready to tick off. */
export function MyTasks() {
  const [scope, setScope] = useState<Scope>("open");
  const { data, isLoading, isError, refetch } = useMyTasks({
    per_page: 50,
    scope: scope === "all" ? undefined : scope,
  });
  const updateStatus = useUpdateMyTaskStatus();

  function changeStatus(task: Task, status: Task["status"]) {
    updateStatus.mutate({ id: task.id, status });
  }

  const tasks = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          size="sm"
          ariaLabel="بازهٔ وظایف من"
          value={scope}
          onValueChange={setScope}
          options={SCOPES}
        />
        {data ? (
          <span className="text-caption text-muted-foreground">
            {data.meta.total} وظیفه در این نما
          </span>
        ) : null}
      </div>

      {isError ? (
        <ErrorState
          title="بارگذاری وظایف ناموفق بود"
          description="ارتباط با سرور برقرار نشد."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              تلاش دوباره
            </Button>
          }
        />
      ) : isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckCheck}
          title="وظیفه‌ای در این نما نیست"
          description="وظایف تازه را مدیر برای شما تعریف می‌کند و همین‌جا نمایش داده می‌شوند."
        />
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <Card>
                <CardContent className="space-y-3 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium">{task.title}</p>
                      {task.description ? (
                        <p className="mt-1 text-caption text-muted-foreground">
                          {task.description}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <Badge variant={PRIORITY_TONES[task.priority]}>{task.priority_label}</Badge>
                      <Badge variant={STATUS_TONES[task.status]}>{task.status_label}</Badge>
                      {task.is_overdue ? <Badge variant="destructive">عقب‌افتاده</Badge> : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-caption text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarClock className="size-3.5" aria-hidden="true" />
                      {formatJalaliDate(task.due_date)}
                    </span>
                    {task.due_time ? (
                      <span className="tabular" dir="ltr">
                        {task.due_time}
                      </span>
                    ) : null}
                    {task.recurrence !== "none" ? (
                      <Badge variant="muted">{task.recurrence_label}</Badge>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {task.status === "pending" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={updateStatus.isPending}
                        onClick={() => changeStatus(task, "in_progress")}
                      >
                        <Play className="size-4" />
                        شروع
                      </Button>
                    ) : null}
                    {task.status !== "done" ? (
                      <Button
                        size="sm"
                        variant="brand"
                        loading={updateStatus.isPending}
                        onClick={() => changeStatus(task, "done")}
                      >
                        <CheckCheck className="size-4" />
                        انجام شد
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        loading={updateStatus.isPending}
                        onClick={() => changeStatus(task, "pending")}
                      >
                        <RotateCcw className="size-4" />
                        بازگردانی
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
