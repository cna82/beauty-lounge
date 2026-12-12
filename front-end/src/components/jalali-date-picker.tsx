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

function shiftMonthValue(jy: number, jm: number, delta: number): { jy: number; jm: number } {
  let month = jm + delta;
  let year = jy;
  if (month < 1) {
    month = 12;
    year -= 1;
  } else if (month > 12) {
    month = 1;
    year += 1;
  }

  return { jy: year, jm: month };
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
  const [focusDay, setFocusDay] = useState(selected?.jd ?? today.jd);

  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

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

  // Roving focus: move DOM focus to the active day when it changes.
  useEffect(() => {
    if (!open) return;
    const node = gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`);
    node?.focus();
  }, [open, focusDay, viewMonth, viewYear]);

  function openPanel() {
    const current = isoToJalali(value);
    setViewYear(current?.jy ?? today.jy);
    setViewMonth(current?.jm ?? today.jm);
    setFocusDay(current?.jd ?? today.jd);
    setOpen(true);
  }

  function selectDay(day: number) {
    onChange(jalaliToIso(viewYear, viewMonth, day));
    setOpen(false);
  }

  const monthLength = jalaaliMonthLength(viewYear, viewMonth);

  function goToDay(day: number) {
    if (day < 1) {
      const { jy, jm } = shiftMonthValue(viewYear, viewMonth, -1);
      setViewYear(jy);
      setViewMonth(jm);
      setFocusDay(jalaaliMonthLength(jy, jm));
    } else if (day > monthLength) {
      const { jy, jm } = shiftMonthValue(viewYear, viewMonth, 1);
      setViewYear(jy);
      setViewMonth(jm);
      setFocusDay(1);
    } else {
      setFocusDay(day);
    }
  }

  function changeMonth(delta: number) {
    const { jy, jm } = shiftMonthValue(viewYear, viewMonth, delta);
    setViewYear(jy);
    setViewMonth(jm);
    setFocusDay(Math.min(focusDay, jalaaliMonthLength(jy, jm)));
  }

  function onGridKeyDown(event: React.KeyboardEvent) {
    switch (event.key) {
      case "ArrowLeft": // RTL: left moves forward in time
        event.preventDefault();
        goToDay(focusDay + 1);
        break;
      case "ArrowRight":
        event.preventDefault();
        goToDay(focusDay - 1);
        break;
      case "ArrowDown":
        event.preventDefault();
        goToDay(focusDay + 7);
        break;
      case "ArrowUp":
        event.preventDefault();
        goToDay(focusDay - 7);
        break;
      case "Home":
        event.preventDefault();
        goToDay(1);
        break;
      case "End":
        event.preventDefault();
        goToDay(monthLength);
        break;
      case "PageUp":
        event.preventDefault();
        changeMonth(-1);
        break;
      case "PageDown":
        event.preventDefault();
        changeMonth(1);
        break;
      default:
        break;
    }
  }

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
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openPanel())}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30",
          !label && "text-muted-foreground",
        )}
      >
        <span>{label || placeholder}</span>
        <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="انتخاب تاریخ"
          className="absolute start-0 top-11 z-[var(--z-popover)] w-72 rounded-xl border border-border bg-popover p-3 shadow-floating"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="ماه بعد"
              className="rounded-md p-1 hover:bg-accent"
              onClick={() => changeMonth(1)}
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
              onClick={() => changeMonth(-1)}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1" aria-hidden="true">
                {day}
              </div>
            ))}
          </div>

          <div ref={gridRef} className="mt-1 grid grid-cols-7 gap-1" onKeyDown={onGridKeyDown}>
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
                  data-day={day}
                  tabIndex={day === focusDay ? 0 : -1}
                  aria-current={isSelected ? "date" : undefined}
                  aria-label={`${fa(day)} ${MONTHS[viewMonth - 1]} ${fa(viewYear)}${
                    isToday ? " (امروز)" : ""
                  }`}
                  onClick={() => selectDay(day)}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/60",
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
                <X className="size-3" aria-hidden="true" />
                پاک کردن
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
