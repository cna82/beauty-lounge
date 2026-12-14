"use client";

import { Clock, Copy, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SegmentedControl } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TimeField } from "@/components/time-field";
import { cn } from "@/lib/utils";
import type { DaySchedule, Shift, ShiftType } from "../types";
import { WEEKDAYS } from "../weekdays";

const FULL_TIME_SHIFT: Shift = {
  start_time: "09:00",
  end_time: "21:00",
  shift_type: "full_time",
  breaks: [],
};

const PART_TIME_SHIFT: Shift = {
  start_time: "09:00",
  end_time: "13:00",
  shift_type: "part_time",
  breaks: [],
};

function defaultShift(mode: ShiftType): Shift {
  return mode === "full_time" ? { ...FULL_TIME_SHIFT } : { ...PART_TIME_SHIFT };
}

export function WeeklyEditor({
  days,
  onChange,
  disabled,
}: {
  days: DaySchedule[];
  onChange: (days: DaySchedule[]) => void;
  disabled?: boolean;
}) {
  function updateDay(weekday: number, updater: (day: DaySchedule) => DaySchedule) {
    onChange(days.map((day) => (day.weekday === weekday ? updater(day) : day)));
  }

  function toggleDay(weekday: number, active: boolean) {
    updateDay(weekday, (day) => ({
      ...day,
      is_active: active,
      shifts: active && day.shifts.length === 0 ? [defaultShift("full_time")] : day.shifts,
    }));
  }

  function setMode(weekday: number, mode: ShiftType) {
    updateDay(weekday, (day) => {
      const shifts = day.shifts.length > 0 ? day.shifts : [defaultShift(mode)];

      if (mode === "full_time") {
        // Collapse every range into one all-day shift.
        const start = shifts.reduce(
          (min, s) => (s.start_time < min ? s.start_time : min),
          shifts[0].start_time,
        );
        const end = shifts.reduce(
          (max, s) => (s.end_time > max ? s.end_time : max),
          shifts[0].end_time,
        );

        return {
          ...day,
          shifts: [{ start_time: start, end_time: end, shift_type: "full_time", breaks: [] }],
        };
      }

      return { ...day, shifts: shifts.map((s) => ({ ...s, shift_type: "part_time" })) };
    });
  }

  function updateShift(weekday: number, index: number, patch: Partial<Shift>) {
    updateDay(weekday, (day) => ({
      ...day,
      shifts: day.shifts.map((shift, i) => (i === index ? { ...shift, ...patch } : shift)),
    }));
  }

  function addShift(weekday: number) {
    updateDay(weekday, (day) => ({
      ...day,
      shifts: [...day.shifts, { ...PART_TIME_SHIFT }],
    }));
  }

  function removeShift(weekday: number, index: number) {
    updateDay(weekday, (day) => ({ ...day, shifts: day.shifts.filter((_, i) => i !== index) }));
  }

  /** Copy this day's hours to every other day (handy for a full week). */
  function applyToAll(weekday: number) {
    const source = days.find((day) => day.weekday === weekday);
    if (!source || !source.is_active) return;

    onChange(
      days.map((day) => ({
        ...day,
        is_active: true,
        shifts: source.shifts.map((shift) => ({ ...shift })),
      })),
    );
  }

  return (
    <div className="space-y-3">
      {WEEKDAYS.map((weekday) => {
        const day = days.find((d) => d.weekday === weekday.value);
        if (!day) return null;

        const mode: ShiftType = day.shifts[0]?.shift_type ?? "full_time";
        const isFullTime = mode === "full_time";

        return (
          <div
            key={weekday.value}
            className={cn(
              "rounded-xl bg-card p-4 shadow-soft ring-1 transition-colors duration-200",
              day.is_active
                ? "ring-foreground/[0.07] dark:ring-foreground/10"
                : "bg-surface-2/50 ring-foreground/[0.05] dark:ring-foreground/[0.08]",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg text-caption font-semibold",
                    day.is_active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  {weekday.label.slice(0, 1)}
                </span>
                <span className="font-medium">{weekday.label}</span>
                {day.is_active ? (
                  <Badge variant="muted">
                    <Clock className="size-3" />
                    {isFullTime ? "تمام‌وقت" : `${day.shifts.length} بازه`}
                  </Badge>
                ) : (
                  <Badge variant="outline">تعطیل</Badge>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {day.is_active ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground"
                          aria-label={`اعمال ساعت‌های ${weekday.label} برای همهٔ روزها`}
                          disabled={disabled}
                          onClick={() => applyToAll(weekday.value)}
                        />
                      }
                    >
                      <Copy className="size-4" />
                    </TooltipTrigger>
                    <TooltipContent>اعمال برای همهٔ روزها</TooltipContent>
                  </Tooltip>
                ) : null}
                <Switch
                  checked={day.is_active}
                  disabled={disabled}
                  aria-label={`${weekday.label} — ${day.is_active ? "فعال" : "تعطیل"}`}
                  onCheckedChange={(checked: boolean) => toggleDay(weekday.value, checked)}
                />
              </div>
            </div>

            {day.is_active ? (
              <div className="mt-4 space-y-3 border-t border-border/60 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SegmentedControl<ShiftType>
                    size="sm"
                    ariaLabel={`${weekday.label} — نوع شیفت`}
                    value={mode}
                    onValueChange={(value) => setMode(weekday.value, value)}
                    options={[
                      { value: "full_time", label: "تمام‌وقت" },
                      { value: "part_time", label: "نیمه‌وقت" },
                    ]}
                  />
                  {!isFullTime ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={disabled}
                      onClick={() => addShift(weekday.value)}
                    >
                      <Plus className="size-4" />
                      افزودن بازه
                    </Button>
                  ) : null}
                </div>

                <div className="space-y-2.5">
                  {day.shifts.map((shift, index) => (
                    <div
                      key={index}
                      className="flex flex-wrap items-end gap-2.5 rounded-lg border border-border/60 bg-surface-2/40 p-3"
                    >
                      <div className="space-y-1">
                        <Label className="text-[0.6875rem] text-muted-foreground">از ساعت</Label>
                        <TimeField
                          value={shift.start_time}
                          disabled={disabled}
                          ariaLabel={`${weekday.label} — شروع`}
                          onChange={(value) =>
                            updateShift(weekday.value, index, { start_time: value })
                          }
                        />
                      </div>
                      <span
                        className="pb-2.5 text-caption text-muted-foreground"
                        aria-hidden="true"
                      >
                        تا
                      </span>
                      <div className="space-y-1">
                        <Label className="text-[0.6875rem] text-muted-foreground">تا ساعت</Label>
                        <TimeField
                          value={shift.end_time}
                          disabled={disabled}
                          ariaLabel={`${weekday.label} — پایان`}
                          onChange={(value) =>
                            updateShift(weekday.value, index, { end_time: value })
                          }
                        />
                      </div>

                      {!isFullTime ? (
                        <div className="ms-auto pb-0.5">
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label="حذف بازه"
                                  disabled={disabled}
                                  onClick={() => removeShift(weekday.value, index)}
                                />
                              }
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </TooltipTrigger>
                            <TooltipContent>حذف بازه</TooltipContent>
                          </Tooltip>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
