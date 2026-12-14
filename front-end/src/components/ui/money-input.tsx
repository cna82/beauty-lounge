"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { useNumericField } from "@/components/ui/numeric-input";
import { moneyToNumber } from "@/lib/money";
import { tomanToWords } from "@/lib/number-words";
import { cn } from "cn";

/**
 * Toman money field. Accepts Persian or Latin digits, groups every three
 * digits as you type, shows Persian digits, and spells the amount out in
 * Persian words underneath. The `value` is a raw Latin digit string.
 */
export function MoneyInput({
  value,
  onValueChange,
  showWords = true,
  disabled,
  className,
  placeholder = "۰",
  id,
}: {
  value: string;
  onValueChange: (raw: string) => void;
  /** Show the amount in Persian words beneath the field. */
  showWords?: boolean;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  id?: string;
}) {
  const { inputRef, display, handleChange } = useNumericField({
    value,
    onValueChange,
    grouping: true,
    persian: true,
  });

  const words = value ? tomanToWords(moneyToNumber(value)) : "";

  return (
    <div className={cn("space-y-1.5", className)}>
      <Input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        dir="ltr"
        disabled={disabled}
        placeholder={placeholder}
        value={display}
        onChange={handleChange}
        className="px-3 text-start tabular"
      />
      {showWords && words ? (
        <p className="min-h-4 text-[0.75rem] leading-5 text-muted-foreground">{words}</p>
      ) : null}
    </div>
  );
}
