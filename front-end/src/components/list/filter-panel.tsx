"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

/** Collapsible advanced-filter panel with a consistent grid + label spacing. */
export function FilterPanel({
  open,
  children,
  className,
}: {
  open: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  if (!open) return null;

  return (
    <div
      className={cn(
        "animate-rise-in rounded-xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.07] dark:ring-foreground/10",
        className,
      )}
    >
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </div>
  );
}

/** Single labelled filter field. */
export function FilterField({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-caption text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

export type ActiveFilter = { key: string; label: string; onClear: () => void };

/** Removable chips summarising the currently applied filters. */
export function ActiveFilters({
  filters,
  onClearAll,
  className,
}: {
  filters: ActiveFilter[];
  onClearAll: () => void;
  className?: string;
}) {
  if (!filters.length) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-caption text-muted-foreground">فیلترهای فعال:</span>
      {filters.map((filter) => (
        <button
          key={filter.key}
          type="button"
          onClick={filter.onClear}
          className="group/chip inline-flex items-center gap-1.5 rounded-full bg-primary/[0.08] px-2.5 py-1 text-caption font-medium text-primary transition-colors outline-none hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          {filter.label}
          <X className="size-3 opacity-60 transition-opacity group-hover/chip:opacity-100" />
          <span className="sr-only">حذف فیلتر</span>
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="rounded-full px-2 py-1 text-caption text-muted-foreground underline-offset-4 transition-colors outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        پاک کردن همه
      </button>
    </div>
  );
}
