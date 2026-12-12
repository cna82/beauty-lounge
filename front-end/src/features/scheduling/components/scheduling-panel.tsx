"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { FullPageLoader } from "@/components/full-page-loader";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { buildDays } from "../build-days";
import { useSaveWorkingHours, useWorkingHours } from "../hooks";
import type { DaySchedule } from "../types";
import { HolidaysSection } from "./holidays-section";
import { WeeklyEditor } from "./weekly-editor";

type Tab = "hours" | "holidays" | "blocked";

const TABS: { value: Tab; label: string }[] = [
  { value: "hours", label: "ساعات کاری" },
  { value: "holidays", label: "تعطیلات" },
  { value: "blocked", label: "زمان‌های مسدود" },
];

export function SchedulingPanel() {
  const [tab, setTab] = useState<Tab>("hours");
  const { data: hours, isLoading } = useWorkingHours();
  const save = useSaveWorkingHours();

  const [draft, setDraft] = useState<DaySchedule[] | null>(null);
  const days = draft ?? buildDays(hours ?? []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="برنامه کاری"
        description="ساعات کاری مجموعه، تعطیلات و زمان‌های مسدود — برای همهٔ لاین‌ها"
      />

      <div className="inline-flex gap-1 rounded-lg bg-muted p-1">
        {TABS.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={tab === item.value ? "default" : "ghost"}
            onClick={() => setTab(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {tab === "hours" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              onClick={() => save.mutate(days, { onSuccess: () => setDraft(null) })}
              disabled={save.isPending || isLoading}
            >
              <Save className="size-4" />
              {save.isPending ? "در حال ذخیره…" : "ذخیره برنامه"}
            </Button>
          </div>
          {isLoading ? (
            <FullPageLoader />
          ) : (
            <WeeklyEditor days={days} onChange={setDraft} disabled={save.isPending} />
          )}
        </div>
      ) : tab === "holidays" ? (
        <HolidaysSection kind="holiday" />
      ) : (
        <HolidaysSection kind="blocked" />
      )}
    </div>
  );
}
