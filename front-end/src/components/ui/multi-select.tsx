"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "cn";

export type MultiSelectOption<T extends string | number = number> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

/**
 * Dropdown with a checkbox list (multi-select). Opens in a portalled popover
 * so it never gets clipped inside cards, and constrains its width to the
 * viewport on phones. An optional search box filters long option lists.
 */
export function MultiSelect<T extends string | number = number>({
  id,
  options,
  value,
  onChange,
  placeholder = "انتخاب کنید",
  searchPlaceholder = "جستجو…",
  emptyMessage = "موردی یافت نشد.",
  clearLabel = "پاک کردن",
  searchable = true,
  loading = false,
  disabled = false,
  invalid = false,
  className,
  onOpenChange,
}: {
  id?: string;
  options: MultiSelectOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  clearLabel?: string;
  searchable?: boolean;
  loading?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedSet = useMemo(() => new Set(value), [value]);
  const selectedOptions = useMemo(
    () =>
      value
        .map((item) => options.find((option) => option.value === item))
        .filter((option): option is MultiSelectOption<T> => Boolean(option)),
    [options, value],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;

    return options.filter((option) =>
      `${option.label} ${option.description ?? ""}`.toLowerCase().includes(needle),
    );
  }, [options, query]);

  function toggle(optionValue: T, checked: boolean) {
    if (checked) {
      if (selectedSet.has(optionValue)) return;
      onChange([...value, optionValue]);
      return;
    }

    onChange(value.filter((item) => item !== optionValue));
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
    onOpenChange?.(next);
  }

  const summary =
    selectedOptions.length > 0 ? selectedOptions.map((option) => option.label).join("، ") : "";

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            data-invalid={invalid || undefined}
            className={cn(
              "flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-card ps-3 pe-2.5 text-sm shadow-2xs transition-[color,box-shadow,border-color] duration-150 outline-none hover:border-primary/25 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 data-invalid:border-destructive data-invalid:outline-2 data-invalid:outline-offset-2 data-invalid:outline-destructive dark:bg-input/25",
              open && "border-ring outline-2 outline-offset-2 outline-ring",
              className,
            )}
          />
        }
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-start",
            selectedOptions.length === 0 && "text-muted-foreground",
          )}
        >
          {summary || placeholder}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {value.length > 0 ? (
            <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[0.6875rem] font-medium text-primary tabular">
              {value.length.toLocaleString("fa-IR")}
            </span>
          ) : null}
          <ChevronDown
            className={cn(
              "size-4 text-muted-foreground transition-transform duration-200",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-(--anchor-width) max-w-[calc(100vw-1rem)] min-w-64 p-2"
      >
        {searchable ? (
          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute inset-y-0 start-2.5 my-auto size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-9 ps-8 text-sm"
            />
          </div>
        ) : null}

        {value.length > 0 && !loading ? (
          <div className="mb-1 flex items-center justify-between px-1">
            <span className="text-[0.6875rem] text-muted-foreground">
              {value.length.toLocaleString("fa-IR")} مورد انتخاب شده
            </span>
            <button
              type="button"
              onClick={() => onChange([])}
              className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.6875rem] text-muted-foreground transition-colors outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-3" aria-hidden="true" />
              {clearLabel}
            </button>
          </div>
        ) : null}

        <div
          role="listbox"
          aria-multiselectable="true"
          className="max-h-60 space-y-0.5 overflow-y-auto pe-0.5"
        >
          {loading ? (
            <p className="px-2 py-4 text-center text-caption text-muted-foreground">
              در حال بارگذاری…
            </p>
          ) : filtered.length === 0 ? (
            <p className="px-2 py-4 text-center text-caption text-muted-foreground">
              {emptyMessage}
            </p>
          ) : (
            filtered.map((option) => {
              const checked = selectedSet.has(option.value);

              return (
                <label
                  key={String(option.value)}
                  className={cn(
                    "flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-accent/70",
                    option.disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    disabled={option.disabled}
                    onCheckedChange={(next) => toggle(option.value, Boolean(next))}
                    aria-label={option.label}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-5">{option.label}</span>
                    {option.description ? (
                      <span className="mt-0.5 block text-[0.6875rem] leading-4 text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                  {checked ? (
                    <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  ) : null}
                </label>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
