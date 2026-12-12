"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toGregorian, toJalaali, jalaaliMonthLength } from "jalaali-js";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

const MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

const WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

const YEAR_MIN = 1340;

function fa(value: number): string {
  return value.toLocaleString("fa-IR", { useGrouping: false });
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function isoToJalali(iso: string): { jy: number; jm: number; jd: number } | null {
  if (!iso) return null;
  const [gy, gm, gd] = iso.split("-").map(Number);
  if (!gy || !gm || !gd) return null;

  return toJalaali(gy, gm, gd);
}

function jalaliToIso(jy: number, jm: number, jd: number): string {
  const { gy, gm, gd } = toGregorian(jy, jm, jd);

  return `${gy}-${pad(gm)}-${pad(gd)}`;
}

export function JalaliDatePicker({
  value,
  onChange,
  placeholder = "انتخاب تاریخ",
  disabled,
  id,
}: {
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
}) {
  const today = useMemo(
    () => toJalaali(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()),
    [],
  );
  const selected = isoToJalali(value);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selected?.jy ?? today.jy);
  const [viewMonth, setViewMonth] = useState(selected?.jm ?? today.jm);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function openPanel() {
    const current = isoToJalali(value);
    setViewYear(current?.jy ?? today.jy);
    setViewMonth(current?.jm ?? today.jm);
    setOpen(true);
  }

  function selectDay(day: number) {
    onChange(jalaliToIso(viewYear, viewMonth, day));
    setOpen(false);
  }

  function shiftMonth(delta: number) {
    let month = viewMonth + delta;
    let year = viewYear;
    if (month < 1) {
      month = 12;
      year -= 1;
    } else if (month > 12) {
      month = 1;
      year += 1;
    }
    setViewMonth(month);
    setViewYear(year);
  }

  const monthLength = jalaaliMonthLength(viewYear, viewMonth);
  const firstDayPersian = (() => {
    const { gy, gm, gd } = toGregorian(viewYear, viewMonth, 1);

    return (new Date(gy, gm - 1, gd).getDay() + 1) % 7;
  })();

  const label = selected ? `${fa(selected.jd)} ${MONTHS[selected.jm - 1]} ${fa(selected.jy)}` : "";

  const years = Array.from({ length: today.jy - YEAR_MIN + 1 }, (_, i) => YEAR_MIN + i);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openPanel())}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30",
          !label && "text-muted-foreground",
        )}
      >
        <span>{label || placeholder}</span>
        <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
      </button>

      {open ? (
        <div className="absolute start-0 top-11 z-50 w-72 rounded-xl border border-border bg-popover p-3 shadow-lg">
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="ماه بعد"
              className="rounded-md p-1 hover:bg-accent"
              onClick={() => shiftMonth(1)}
            >
              <ChevronLeft className="size-4" />
            </button>
            <div className="flex items-center gap-1">
              <select
                aria-label="ماه"
                className="rounded-md border border-input bg-transparent px-1 py-1 text-sm"
                value={viewMonth}
                onChange={(event) => setViewMonth(Number(event.target.value))}
              >
                {MONTHS.map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </select>
              <select
                aria-label="سال"
                className="rounded-md border border-input bg-transparent px-1 py-1 text-sm"
                value={viewYear}
                onChange={(event) => setViewYear(Number(event.target.value))}
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {fa(year)}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-label="ماه قبل"
              className="rounded-md p-1 hover:bg-accent"
              onClick={() => shiftMonth(-1)}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayPersian }).map((_, index) => (
              <div key={`empty-${index}`} />
            ))}
            {Array.from({ length: monthLength }).map((_, index) => {
              const day = index + 1;
              const isSelected =
                selected?.jy === viewYear && selected?.jm === viewMonth && selected?.jd === day;
              const isToday = today.jy === viewYear && today.jm === viewMonth && today.jd === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDay(day)}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md text-sm transition-colors hover:bg-accent",
                    isSelected && "bg-primary text-primary-foreground hover:bg-primary",
                    !isSelected && isToday && "border border-primary text-primary",
                  )}
                >
                  {fa(day)}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2">
            <button
              type="button"
              className="text-xs text-primary hover:underline"
              onClick={() => {
                onChange(jalaliToIso(today.jy, today.jm, today.jd));
                setOpen(false);
              }}
            >
              امروز
            </button>
            {value ? (
              <button
                type="button"
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                <X className="size-3" />
                پاک کردن
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
