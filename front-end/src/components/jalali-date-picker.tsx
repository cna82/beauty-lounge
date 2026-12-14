"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-media-query";
import { cn } from "cn";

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

const DEFAULT_MIN_YEAR = 1300;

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

/**
 * Jalali (Persian) date picker. Fully keyboard operable with a roving tabindex
 * and ARIA roles. On phones it opens as a bottom sheet; on tablet/desktop it
 * opens as an anchored popover. The stored value is always an ISO (Gregorian)
 * date string so it can be sent to the API unchanged.
 */
export function JalaliDatePicker({
  value,
  onChange,
  placeholder = "انتخاب تاریخ",
  disabled,
  id,
  className,
  min,
  max,
  invalid,
  quickSelect = false,
}: {
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  /** Earliest selectable ISO date (inclusive). */
  min?: string;
  /** Latest selectable ISO date (inclusive). */
  max?: string;
  invalid?: boolean;
  /** Show the month/year quick-select view (useful for birth dates). */
  quickSelect?: boolean;
}) {
  const isMobile = useIsMobile();
  const today = useMemo(
    () => toJalaali(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()),
    [],
  );
  const selected = isoToJalali(value);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selected?.jy ?? today.jy);
  const [viewMonth, setViewMonth] = useState(selected?.jm ?? today.jm);
  const [focusDay, setFocusDay] = useState(selected?.jd ?? today.jd);
  const [quickView, setQuickView] = useState<"days" | "months" | "years">("days");

  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open || quickView !== "days") return;
    const node = gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`);
    node?.focus();
  }, [open, focusDay, viewMonth, viewYear, quickView]);

  function openPanel() {
    const current = isoToJalali(value);
    setViewYear(current?.jy ?? today.jy);
    setViewMonth(current?.jm ?? today.jm);
    setFocusDay(current?.jd ?? today.jd);
    setQuickView("days");
    setOpen(true);
  }

  function selectDay(day: number) {
    onChange(jalaliToIso(viewYear, viewMonth, day));
    setOpen(false);
  }

  const monthLength = jalaaliMonthLength(viewYear, viewMonth);

  function isDisabledDay(day: number): boolean {
    const iso = jalaliToIso(viewYear, viewMonth, day);
    if (min && iso < min) return true;
    if (max && iso > max) return true;

    return false;
  }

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

  const years = useMemo(() => {
    const list: number[] = [];
    for (let year = today.jy + 5; year >= DEFAULT_MIN_YEAR; year -= 1) list.push(year);

    return list;
  }, [today.jy]);

  const panel = (
    <div
      role="dialog"
      aria-label="انتخاب تاریخ"
      className={cn(
        "animate-pop-in z-[var(--z-popover)] rounded-2xl bg-popover/97 p-3.5 shadow-floating ring-1 ring-foreground/10 backdrop-blur-md",
        isMobile
          ? "fixed inset-x-0 bottom-0 rounded-b-none pb-[max(1rem,env(safe-area-inset-bottom))]"
          : "absolute start-0 top-11 w-[20rem]",
      )}
    >
      {quickView === "days" ? (
        <>
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="ماه بعد"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
              onClick={() => changeMonth(1)}
            >
              <ChevronLeft className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setQuickView(quickSelect ? "months" : "days")}
              aria-label="انتخاب سریع ماه و سال"
              className={cn(
                "rounded-lg px-2 py-1 font-heading text-sm font-semibold transition-colors outline-none",
                quickSelect
                  ? "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40"
                  : "cursor-default",
              )}
            >
              {MONTHS[viewMonth - 1]} {fa(viewYear)}
            </button>

            <button
              type="button"
              aria-label="ماه قبل"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
              onClick={() => changeMonth(-1)}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {!quickSelect ? (
            <div className="mb-3 flex items-center justify-center gap-1.5">
              <select
                aria-label="ماه"
                className="h-8 rounded-lg border border-input bg-card px-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 dark:bg-input/25"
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
                className="h-8 rounded-lg border border-input bg-card px-1.5 text-sm tabular outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 dark:bg-input/25"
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
          ) : null}

          <div className="grid grid-cols-7 gap-1 text-center text-[0.6875rem] text-muted-foreground">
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
              const isFriday = (firstDayPersian + index) % 7 === 6;
              const isDisabled = isDisabledDay(day);

              return (
                <button
                  key={day}
                  type="button"
                  data-day={day}
                  disabled={isDisabled}
                  tabIndex={day === focusDay ? 0 : -1}
                  aria-current={isSelected ? "date" : undefined}
                  aria-label={`${fa(day)} ${MONTHS[viewMonth - 1]} ${fa(viewYear)}${
                    isToday ? " (امروز)" : ""
                  }`}
                  onClick={() => selectDay(day)}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg text-sm tabular transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent",
                    isFriday && !isSelected && "text-destructive/80",
                    isSelected && "bg-primary font-medium text-primary-foreground hover:bg-primary",
                    !isSelected && isToday && "font-medium text-primary ring-1 ring-primary/40",
                  )}
                >
                  {fa(day)}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
            <button
              type="button"
              className="rounded-md px-1.5 py-0.5 text-xs font-medium text-primary transition-colors outline-none hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring/40"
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
                className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-muted-foreground transition-colors outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-destructive/40"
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
        </>
      ) : null}

      {quickView === "months" ? (
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="سال قبل"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40"
              onClick={() => setViewYear((year) => year - 1)}
            >
              <ChevronRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setQuickView("years")}
              className="rounded-lg px-2 py-1 font-heading text-sm font-semibold outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {fa(viewYear)}
            </button>
            <button
              type="button"
              aria-label="سال بعد"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40"
              onClick={() => setViewYear((year) => year + 1)}
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {MONTHS.map((name, index) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setViewMonth(index + 1);
                  setQuickView("days");
                  setFocusDay(1);
                }}
                className={cn(
                  "rounded-lg px-2 py-2.5 text-caption transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40",
                  viewMonth === index + 1 && "bg-primary/10 font-medium text-primary",
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {quickView === "years" ? (
        <div>
          <div className="mb-3 text-center font-heading text-sm font-semibold">انتخاب سال</div>
          <div className="grid max-h-64 grid-cols-3 gap-1.5 overflow-y-auto pe-1">
            {years.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => {
                  setViewYear(year);
                  setQuickView("months");
                }}
                className={cn(
                  "rounded-lg px-2 py-2.5 text-caption tabular transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40",
                  viewYear === year && "bg-primary/10 font-medium text-primary",
                )}
              >
                {fa(year)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-invalid={invalid || undefined}
        onClick={() => (open ? setOpen(false) : openPanel())}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card ps-3 pe-2.5 text-sm shadow-2xs transition-[color,box-shadow,border-color] duration-150 outline-none hover:border-primary/25 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/25",
          !label && "text-muted-foreground",
          invalid &&
            "border-destructive ring-3 ring-destructive/20 focus-visible:border-destructive",
          open && "border-ring ring-3 ring-ring/30",
        )}
      >
        <span className="truncate tabular">{label || placeholder}</span>
        <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>

      {open ? (
        <>
          {isMobile ? (
            <div
              className="fixed inset-0 z-[var(--z-overlay)] bg-black/35 supports-backdrop-filter:backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
          ) : null}
          {panel}
        </>
      ) : null}
    </div>
  );
}
