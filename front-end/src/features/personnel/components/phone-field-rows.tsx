"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

export type PhoneRowModel = {
  id: string;
  phone?: string;
  label?: string | null;
  is_primary?: boolean;
};

export type PhoneRowError =
  { phone?: { message?: string }; label?: { message?: string } } | undefined;

type InputProps = React.ComponentProps<"input">;

/**
 * Presentational repeating phone rows shared by the personnel and guarantor
 * sections. The parent owns the react-hook-form field array and passes bound
 * register/setter helpers, so this stays generic and type-safe.
 */
export function PhoneFieldRows({
  rows,
  errors,
  registerPhone,
  registerLabel,
  isPrimary,
  onPrimaryChange,
  onRemove,
  onAdd,
  addLabel = "افزودن شماره",
  emptyHint = "هنوز شماره‌ای ثبت نشده است.",
  disabled,
}: {
  rows: PhoneRowModel[];
  errors?: PhoneRowError[];
  registerPhone: (index: number) => InputProps;
  registerLabel: (index: number) => InputProps;
  isPrimary: (index: number) => boolean;
  onPrimaryChange: (index: number, value: boolean) => void;
  onRemove: (index: number) => void;
  onAdd: () => void;
  addLabel?: string;
  emptyHint?: string;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2.5">
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface-2/40 px-3 py-5 text-center text-caption text-muted-foreground">
          {emptyHint}
        </p>
      ) : null}

      {rows.map((row, index) => (
        <div
          key={row.id}
          className="flex flex-wrap items-start gap-2 rounded-lg border border-border/60 bg-surface-2/40 p-2.5"
        >
          <div className="min-w-40 flex-1">
            <Input
              placeholder="مثلاً ۰۹۱۲۱۱۱۸۹۹۸"
              dir="ltr"
              aria-label={`شمارهٔ تلفن ${index + 1}`}
              disabled={disabled}
              {...registerPhone(index)}
            />
            {errors?.[index]?.phone?.message ? (
              <p className="mt-1 text-[0.75rem] font-medium text-destructive" role="alert">
                {errors[index]?.phone?.message}
              </p>
            ) : null}
          </div>
          <Input
            className="w-28"
            placeholder="برچسب"
            aria-label={`برچسب شمارهٔ ${index + 1}`}
            disabled={disabled}
            {...registerLabel(index)}
          />
          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-caption text-muted-foreground">
            <Checkbox
              checked={isPrimary(index)}
              disabled={disabled}
              onCheckedChange={(checked) => onPrimaryChange(index, Boolean(checked))}
            />
            اصلی
          </label>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="حذف شماره"
            disabled={disabled}
            onClick={() => onRemove(index)}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ))}

      <Button type="button" variant="outline" size="sm" onClick={onAdd} disabled={disabled}>
        <Plus className="size-4" />
        {addLabel}
      </Button>
    </div>
  );
}
