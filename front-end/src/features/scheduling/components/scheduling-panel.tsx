"use client";

import { useState } from "react";
import { Ban, CalendarOff, Clock, Save } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizeTime } from "@/components/time-field";
import { buildDays } from "../build-days";
import { useSaveWorkingHours, useWorkingHours } from "../hooks";
import type { DaySchedule } from "../types";
import { HolidaysSection } from "./holidays-section";
import { WeeklyEditor } from "./weekly-editor";

type Tab = "hours" | "holidays" | "blocked";

const TABS = [
  { value: "hours" as const, label: "ساعات کاری", icon: Clock },
  { value: "holidays" as const, label: "تعطیلات", icon: CalendarOff },
  { value: "blocked" as const, label: "زمان‌های مسدود", icon: Ban },
];

/** Ensure every shift has valid HH:MM times before it is sent to the API. */
function normalizeDays(days: DaySchedule[]): DaySchedule[] {
  return days.map((day) => ({
    ...day,
    shifts: day.shifts.map((shift) => ({
      start_time: normalizeTime(shift.start_time),
      end_time: normalizeTime(shift.end_time),
      shift_type: shift.shift_type,
      breaks: [],
    })),
  }));
}

export function SchedulingPanel() {
  const [tab, setTab] = useState<Tab>("hours");
  const { data: hours, isLoading } = useWorkingHours();
  const save = useSaveWorkingHours();

  const [draft, setDraft] = useState<DaySchedule[] | null>(null);
  const days = draft ?? buildDays(hours ?? []);
  const dirty = draft !== null;

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "برنامه کاری" }]}
        title="برنامه کاری"
        description="ساعات کاری مجموعه، تعطیلات و زمان‌های مسدود — برای همهٔ لاین‌ها"
        actions={
          <SegmentedControl
            ariaLabel="بخش برنامه کاری"
            value={tab}
            onValueChange={setTab}
            options={TABS}
          />
        }
      />

      {tab === "hours" ? (
        isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : (
          <WeeklyEditor days={days} onChange={setDraft} disabled={save.isPending} />
        )
      ) : tab === "holidays" ? (
        <HolidaysSection kind="holiday" />
      ) : (
        <HolidaysSection kind="blocked" />
      )}

      {/* Sticky save bar: only for the weekly hours editor. */}
      {tab === "hours" && dirty ? (
        <div className="sticky bottom-4 z-[var(--z-sticky)] flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/75 bg-card px-4 py-3 shadow-floating">
          <span className="text-caption text-muted-foreground">
            تغییرات ذخیره‌نشده در ساعات کاری وجود دارد.
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setDraft(null)} disabled={save.isPending}>
              بازگردانی
            </Button>
            <Button
              variant="brand"
              loading={save.isPending}
              onClick={() => save.mutate(normalizeDays(days), { onSuccess: () => setDraft(null) })}
            >
              <Save className="size-4" />
              ذخیره برنامه
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
