"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { FullPageLoader } from "@/components/full-page-loader";
import { NativeSelect } from "@/components/native-select";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { buildDays } from "../build-days";
import { useExperts, useSaveWorkingHours, useWorkingHours } from "../hooks";
import type { DaySchedule } from "../types";
import { HolidaysSection } from "./holidays-section";
import { WeeklyEditor } from "./weekly-editor";

export function SchedulingPanel() {
  const { data: experts, isLoading: loadingExperts } = useExperts();
  const [selectedExpertId, setSelectedExpertId] = useState<number | null>(null);
  const expertId = selectedExpertId ?? experts?.[0]?.id ?? 0;

  const { data: hours, isLoading: loadingHours } = useWorkingHours(expertId);
  const save = useSaveWorkingHours(expertId);

  // Local edits live in a draft; when null, the schedule is derived from the server.
  const [draft, setDraft] = useState<DaySchedule[] | null>(null);
  const days = draft ?? buildDays(hours ?? []);

  function handleExpertChange(id: number) {
    setSelectedExpertId(id);
    setDraft(null);
  }

  function handleSave() {
    save.mutate(days, { onSuccess: () => setDraft(null) });
  }

  const hasExperts = (experts ?? []).length > 0;

  return (
    <div className="space-y-6">
      <PageHeader title="زمان‌بندی" description="ساعات کاری هفتگی کارشناسان و تعطیلی‌ها" />

      {loadingExperts ? (
        <FullPageLoader />
      ) : !hasExperts ? (
        <p className="text-sm text-muted-foreground">هنوز کارشناسی ثبت نشده است.</p>
      ) : (
        <>
          <div className="max-w-xs space-y-2">
            <Label htmlFor="scheduling-expert">کارشناس</Label>
            <NativeSelect
              id="scheduling-expert"
              value={expertId}
              onChange={(event) => handleExpertChange(Number(event.target.value))}
            >
              {(experts ?? []).map((expert) => (
                <option key={expert.id} value={expert.id}>
                  {expert.name ?? expert.phone}
                </option>
              ))}
            </NativeSelect>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">برنامهٔ هفتگی</h2>
              <Button
                onClick={handleSave}
                disabled={save.isPending || loadingHours || expertId === 0}
              >
                <Save className="size-4" />
                {save.isPending ? "در حال ذخیره…" : "ذخیره برنامه"}
              </Button>
            </div>

            {loadingHours ? (
              <FullPageLoader />
            ) : (
              <WeeklyEditor days={days} onChange={setDraft} disabled={save.isPending} />
            )}
          </section>

          <section className="space-y-4 border-t border-border/60 pt-6">
            <h2 className="text-lg font-semibold">تعطیلی‌ها</h2>
            <HolidaysSection />
          </section>
        </>
      )}
    </div>
  );
}
