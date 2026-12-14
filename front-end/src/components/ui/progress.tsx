"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "cn";

/**
 * Thin, brand-colored progress bar. `value` is 0–100; omit it for the
 * indeterminate state.
 */
function Progress({
  className,
  value,
  ...props
}: ProgressPrimitive.Root.Props & { className?: string }) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <ProgressPrimitive.Track className="relative h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
        <ProgressPrimitive.Indicator className="h-full rounded-full bg-primary transition-[width] duration-500 ease-[var(--ease-swift)] data-indeterminate:w-1/3 data-indeterminate:animate-pulse" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
