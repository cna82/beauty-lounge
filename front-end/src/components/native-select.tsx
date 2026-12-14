import { ChevronDown } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Native `<select>` styled to match the design system. Prefer this for plain
 * option lists; the Base UI `Select` is for richer, custom-rendered choices.
 * Width utilities passed via `className` apply to the wrapper.
 */
export function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className={cn("relative w-full", className)}>
      <select
        className={cn(
          "h-10 w-full appearance-none rounded-lg border border-input bg-card ps-3 pe-9 text-sm shadow-2xs transition-[color,box-shadow,border-color] duration-150 outline-none hover:border-primary/25 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-destructive dark:bg-input/25",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}
