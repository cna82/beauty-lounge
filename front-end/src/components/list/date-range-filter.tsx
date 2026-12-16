"use client";

import { useMemo } from "react";
import { CalendarRange } from "lucide-react";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { SegmentedControl } from "@/components/ui/segmented";
import { Button } from "@/components/ui/button";
import { toGregorian, toJalaali } from "jalaali-js";

export type DateRange = { from: string; to: string };

export type DateRangePreset = "today" | "yesterday" | "week" | "month" | "jalali_month" | "custom";

function iso(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function shift(days: number): string {
  const date = new Date();

  date.setDate(date.getDate() + days);

  return iso(date);
}

/** First day of the current Persian month, as a Gregorian date string. */
function jalaliMonthStart(): string {
  const now = new Date();
  const { jy, jm } = toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const { gy, gm, gd } = toGregorian(jy, jm, 1);

  return iso(new Date(gy, gm - 1, gd));
}

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "امروز" },
  { value: "yesterday", label: "دیروز" },
  { value: "week", label: "۷ روز" },
  { value: "month", label: "۳۰ روز" },
  { value: "jalali_month", label: "این ماه" },
  { value: "custom", label: "سفارشی" },
];

export function presetRange(preset: DateRangePreset, current: DateRange): DateRange {
  switch (preset) {
    case "today":
      return { from: iso(new Date()), to: iso(new Date()) };
    case "yesterday":
      return { from: shift(-1), to: shift(-1) };
    case "week":
      return { from: shift(-6), to: iso(new Date()) };
    case "month":
      return { from: shift(-29), to: iso(new Date()) };
    case "jalali_month":
      return { from: jalaliMonthStart(), to: iso(new Date()) };
    default:
      return current;
  }
}

/**
 * Day-range filter: quick presets plus an exact Jalali range. Used by the
 * performed-services screen and the visit ledger report.
 */
export function DateRangeFilter({
  value,
  onChange,
  preset,
  onPresetChange,
  className,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
  preset: DateRangePreset;
  onPresetChange: (preset: DateRangePreset) => void;
  className?: string;
}) {
  const isCustom = preset === "custom";

  const label = useMemo(
    () => PRESETS.find((item) => item.value === preset)?.label ?? "سفارشی",
    [preset],
  );

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          size="sm"
          ariaLabel="بازهٔ زمانی"
          value={preset}
          onValueChange={onPresetChange}
          options={PRESETS}
        />
        {isCustom ? (
          <div className="flex flex-wrap items-center gap-2">
            <JalaliDatePicker
              value={value.from}
              placeholder="از تاریخ"
              onChange={(from) => onChange({ ...value, from })}
            />
            <span className="text-caption text-muted-foreground">تا</span>
            <JalaliDatePicker
              value={value.to}
              placeholder="تا تاریخ"
              onChange={(to) => onChange({ ...value, to })}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => {
                onPresetChange("month");
                onChange(presetRange("month", value));
              }}
            >
              پاک کردن
            </Button>
          </div>
        ) : (
          <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
            <CalendarRange className="size-3.5" aria-hidden="true" />
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
