"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { Switch } from "@/components/ui/switch";
import { TimeField } from "@/components/time-field";
import type { DaySchedule, Shift, ShiftType } from "../types";
import { WEEKDAYS } from "../weekdays";

const DEFAULT_SHIFT: Shift = {
  start_time: "09:00",
  end_time: "18:00",
  shift_type: "full_time",
  breaks: [],
};
const DEFAULT_BREAK = { start_time: "13:00", end_time: "13:30" };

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
      shifts: active && day.shifts.length === 0 ? [{ ...DEFAULT_SHIFT }] : day.shifts,
    }));
  }

  function updateShift(weekday: number, index: number, patch: Partial<Shift>) {
    updateDay(weekday, (day) => ({
      ...day,
      shifts: day.shifts.map((shift, i) => (i === index ? { ...shift, ...patch } : shift)),
    }));
  }

  function addShift(weekday: number) {
    updateDay(weekday, (day) => ({ ...day, shifts: [...day.shifts, { ...DEFAULT_SHIFT }] }));
  }

  function removeShift(weekday: number, index: number) {
    updateDay(weekday, (day) => ({ ...day, shifts: day.shifts.filter((_, i) => i !== index) }));
  }

  function addBreak(weekday: number, index: number) {
    updateDay(weekday, (day) => ({
      ...day,
      shifts: day.shifts.map((shift, i) =>
        i === index ? { ...shift, breaks: [...shift.breaks, { ...DEFAULT_BREAK }] } : shift,
      ),
    }));
  }

  function updateBreak(
    weekday: number,
    index: number,
    breakIndex: number,
    patch: { start_time?: string; end_time?: string },
  ) {
    updateDay(weekday, (day) => ({
      ...day,
      shifts: day.shifts.map((shift, i) =>
        i === index
          ? {
              ...shift,
              breaks: shift.breaks.map((br, bi) => (bi === breakIndex ? { ...br, ...patch } : br)),
            }
          : shift,
      ),
    }));
  }

  function removeBreak(weekday: number, index: number, breakIndex: number) {
    updateDay(weekday, (day) => ({
      ...day,
      shifts: day.shifts.map((shift, i) =>
        i === index
          ? { ...shift, breaks: shift.breaks.filter((_, bi) => bi !== breakIndex) }
          : shift,
      ),
    }));
  }

  return (
    <div className="space-y-3">
      {WEEKDAYS.map((weekday) => {
        const day = days.find((d) => d.weekday === weekday.value);
        if (!day) return null;

        return (
          <div key={weekday.value} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">{weekday.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {day.is_active ? "فعال" : "تعطیل"}
                </span>
                <Switch
                  checked={day.is_active}
                  disabled={disabled}
                  onCheckedChange={(checked: boolean) => toggleDay(weekday.value, checked)}
                />
              </div>
            </div>

            {day.is_active ? (
              <div className="mt-4 space-y-4">
                {day.shifts.map((shift, index) => (
                  <div key={index} className="rounded-lg bg-muted/50 p-3">
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">نوع شیفت</Label>
                        <NativeSelect
                          className="w-28"
                          value={shift.shift_type}
                          disabled={disabled}
                          onChange={(event) =>
                            updateShift(weekday.value, index, {
                              shift_type: event.target.value as ShiftType,
                            })
                          }
                        >
                          <option value="full_time">تمام‌وقت</option>
                          <option value="part_time">نیمه‌وقت</option>
                        </NativeSelect>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">شروع</Label>
                        <TimeField
                          value={shift.start_time}
                          disabled={disabled}
                          onChange={(value) =>
                            updateShift(weekday.value, index, { start_time: value })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">پایان</Label>
                        <TimeField
                          value={shift.end_time}
                          disabled={disabled}
                          onChange={(value) =>
                            updateShift(weekday.value, index, { end_time: value })
                          }
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="حذف شیفت"
                        disabled={disabled}
                        onClick={() => removeShift(weekday.value, index)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>

                    <div className="mt-3 space-y-2 border-t border-border/60 pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">استراحت‌ها</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={disabled}
                          onClick={() => addBreak(weekday.value, index)}
                        >
                          <Plus className="size-3.5" />
                          استراحت
                        </Button>
                      </div>
                      {shift.breaks.map((br, breakIndex) => (
                        <div key={breakIndex} className="flex items-center gap-2">
                          <TimeField
                            value={br.start_time}
                            disabled={disabled}
                            onChange={(value) =>
                              updateBreak(weekday.value, index, breakIndex, { start_time: value })
                            }
                          />
                          <span className="text-xs text-muted-foreground">تا</span>
                          <TimeField
                            value={br.end_time}
                            disabled={disabled}
                            onChange={(value) =>
                              updateBreak(weekday.value, index, breakIndex, { end_time: value })
                            }
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="حذف استراحت"
                            disabled={disabled}
                            onClick={() => removeBreak(weekday.value, index, breakIndex)}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled}
                  onClick={() => addShift(weekday.value)}
                >
                  <Plus className="size-4" />
                  افزودن شیفت
                </Button>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
