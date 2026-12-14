"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toEnglishDigits } from "@/lib/digits";
import { cn } from "cn";

/**
 * Normalize any typed time ("9", "0900", "9:5", "۰۹:۰۰") into a valid 24h
 * "HH:MM" string. Empty input falls back to "00:00" so the value is always
 * valid for the API (which expects H:i).
 */
export function normalizeTime(value: string): string {
  const digits = toEnglishDigits(value).replace(/\D/g, "").slice(0, 4);
  if (!digits) return "00:00";

  const hours = Math.min(23, Number(digits.slice(0, 2).padStart(2, "0")) || 0);
  const minutes = Math.min(59, Number(digits.slice(2, 4).padEnd(2, "0")) || 0);

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Typable 24-hour time field. Accepts Persian/Latin digits and formats to
 * HH:MM as you type, so the hours always read on the left of the colon and the
 * minutes on the right — no dropdown and no AM/PM ambiguity.
 */
export function TimeField({
  value,
  onChange,
  disabled,
  id,
  className,
  ariaLabel,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
  ariaLabel?: string;
  invalid?: boolean;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const digits = toEnglishDigits(event.target.value).replace(/\D/g, "").slice(0, 4);
    const next = digits.length <= 2 ? digits : `${digits.slice(0, 2)}:${digits.slice(2)}`;
    onChange(next);
  }

  function handleBlur() {
    onChange(normalizeTime(value));
  }

  return (
    <div className={cn("relative", className)}>
      <Clock
        className="pointer-events-none absolute inset-y-0 start-2.5 my-auto size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        dir="ltr"
        disabled={disabled}
        placeholder="09:00"
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={(event) => event.target.select()}
        className="w-[6.5rem] ps-8 text-center tabular"
      />
    </div>
  );
}
