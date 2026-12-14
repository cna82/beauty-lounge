"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { countDigitChars, digitsOnly, positionAfterDigit, toPersianDigits } from "@/lib/digits";
import { groupDigits } from "@/lib/money";
import { cn } from "cn";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

function formatDisplay(raw: string, grouping: boolean, persian: boolean): string {
  const digits = digitsOnly(raw);
  if (!digits) return "";

  const grouped = grouping ? groupDigits(digits) : digits;

  return persian ? toPersianDigits(grouped) : grouped;
}

/**
 * Controlled numeric field that accepts Persian or Latin digits, optionally
 * groups thousands and renders Persian digits — while keeping the caret from
 * jumping on type, and handling paste/backspace correctly.
 *
 * The `value` is always a raw Latin digit string (no separators), so it can be
 * sent to the API unchanged.
 */
export function useNumericField({
  value,
  onValueChange,
  grouping = false,
  persian = true,
  maxDigits,
}: {
  value: string;
  onValueChange: (raw: string) => void;
  grouping?: boolean;
  persian?: boolean;
  maxDigits?: number;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const caretDigits = React.useRef<number | null>(null);

  const display = React.useMemo(
    () => formatDisplay(value, grouping, persian),
    [value, grouping, persian],
  );

  useIsomorphicLayoutEffect(() => {
    if (caretDigits.current === null) return;
    const element = inputRef.current;
    if (!element) return;

    const position = positionAfterDigit(element.value, caretDigits.current);
    element.setSelectionRange(position, position);
    caretDigits.current = null;
  }, [display]);

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const element = event.target;
      const selectionStart = element.selectionStart ?? element.value.length;
      const digitsBeforeCaret = countDigitChars(element.value.slice(0, selectionStart));

      let raw = digitsOnly(element.value);
      if (maxDigits && raw.length > maxDigits) raw = raw.slice(0, maxDigits);

      caretDigits.current = maxDigits ? Math.min(digitsBeforeCaret, raw.length) : digitsBeforeCaret;
      onValueChange(raw);
    },
    [maxDigits, onValueChange],
  );

  return { inputRef, display, handleChange };
}

export type NumericInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type" | "ref"
> & {
  value: string;
  onValueChange: (raw: string) => void;
  /** Insert thousands separators. */
  grouping?: boolean;
  /** Render Persian digits (default true). */
  persian?: boolean;
  /** Maximum number of digits allowed. */
  maxDigits?: number;
};

export function NumericInput({
  value,
  onValueChange,
  grouping = false,
  persian = true,
  maxDigits,
  className,
  dir = "ltr",
  ...props
}: NumericInputProps) {
  const { inputRef, display, handleChange } = useNumericField({
    value,
    onValueChange,
    grouping,
    persian,
    maxDigits,
  });

  return (
    <Input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      dir={dir}
      value={display}
      onChange={handleChange}
      className={cn("text-start tabular", className)}
      {...props}
    />
  );
}
