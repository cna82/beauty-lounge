"use client";

import { useId, useMemo, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "cn";

export type SearchableSelectOption = {
  value: number;
  label: string;
  description?: string;
  disabled?: boolean;
};

/**
 * Single-select dropdown with an in-field search box. The popover is portalled
 * and width-constrained so it stays usable on small screens.
 */
export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = "انتخاب کنید",
  searchPlaceholder = "جستجو…",
  emptyMessage = "موردی یافت نشد.",
  disabled = false,
  invalid = false,
  loading = false,
  className,
  clearable = true,
  onQueryChange,
}: {
  id?: string;
  options: SearchableSelectOption[];
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  loading?: boolean;
  className?: string;
  clearable?: boolean;
  onQueryChange?: (query: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;

  const selected = options.find((option) => option.value === value) ?? null;
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;

    return options.filter((option) =>
      `${option.label} ${option.description ?? ""}`.toLowerCase().includes(needle),
    );
  }, [options, query]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery("");
      onQueryChange?.("");
    }
  }

  function select(optionValue: number | null) {
    onChange(optionValue);
    handleOpenChange(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <button
            id={id}
            type="button"
            disabled={disabled}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={listboxId}
            aria-invalid={invalid || undefined}
            className={cn(
              "flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-card ps-3 pe-2.5 text-sm shadow-2xs transition-[color,box-shadow,border-color] duration-150 outline-none hover:border-primary/25 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-destructive dark:bg-input/25",
              open && "border-ring outline-2 outline-offset-2 outline-ring",
              className,
            )}
          />
        }
      >
        <span
          className={cn("min-w-0 flex-1 truncate text-start", !selected && "text-muted-foreground")}
        >
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-(--anchor-width) max-w-[calc(100vw-1rem)] min-w-64 p-2"
      >
        <div className="relative mb-2">
          <Search
            className="pointer-events-none absolute inset-y-0 start-2.5 my-auto size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(event) => {
              const next = event.target.value;
              setQuery(next);
              onQueryChange?.(next);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-9 ps-8 pe-8 text-sm"
          />
          {query ? (
            <button
              type="button"
              aria-label="پاک کردن جستجو"
              onClick={() => setQuery("")}
              className="absolute inset-y-0 end-2.5 my-auto flex size-5 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {selected && clearable && !loading ? (
          <button
            type="button"
            onClick={() => select(null)}
            className="mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[0.75rem] text-muted-foreground transition-colors outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X className="size-3.5" aria-hidden="true" />
            حذف انتخاب فعلی
          </button>
        ) : null}

        <div id={listboxId} role="listbox" className="max-h-60 space-y-0.5 overflow-y-auto pe-0.5">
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
              const active = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  disabled={option.disabled}
                  onClick={() => select(option.value)}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-lg px-2 py-2 text-start text-sm transition-colors outline-none hover:bg-accent/70 focus-visible:bg-accent/70 disabled:cursor-not-allowed disabled:opacity-50",
                    active && "bg-primary/10 text-primary",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block leading-5">{option.label}</span>
                    {option.description ? (
                      <span className="mt-0.5 block text-[0.6875rem] leading-4 text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                  {active ? <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : null}
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
