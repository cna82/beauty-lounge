"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

/**
 * Standard search field: leading search icon (inline-start) and a clear
 * affordance. RTL-aware through logical properties. Controlled via
 * `onValueChange`.
 */
export function SearchInput({
  value,
  onValueChange,
  placeholder = "جستجو…",
  className,
  wrapperClassName,
  ...props
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  wrapperClassName?: string;
} & Omit<React.ComponentProps<"input">, "value" | "onChange" | "type">) {
  return (
    <div className={cn("group/search relative min-w-56 flex-1", wrapperClassName)}>
      <Search
        className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground transition-colors group-focus-within/search:text-primary"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
        className={cn("ps-9 pe-9 [&::-webkit-search-cancel-button]:hidden", className)}
        {...props}
      />
      {value ? (
        <button
          type="button"
          aria-label="پاک کردن جستجو"
          onClick={() => onValueChange("")}
          className="absolute inset-y-0 end-2 my-auto flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
