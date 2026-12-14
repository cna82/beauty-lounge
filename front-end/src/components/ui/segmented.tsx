"use client";

import { cn } from "cn";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
};

/**
 * Segmented control for switching views or filters. Radio-group semantics keep
 * it accessible (arrow keys move between options via the roving tabindex).
 */
export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  options,
  className,
  ariaLabel,
  size = "default",
}: {
  value: T;
  onValueChange: (value: T) => void;
  options: SegmentedOption<T>[];
  className?: string;
  ariaLabel: string;
  size?: "sm" | "default";
}) {
  function onKeyDown(event: React.KeyboardEvent) {
    const index = options.findIndex((option) => option.value === value);
    if (index < 0) return;

    // RTL: left/right are mirrored for a horizontal control.
    const forward = event.key === "ArrowLeft" ? 1 : event.key === "ArrowRight" ? -1 : 0;
    if (!forward && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();

    let nextIndex = index;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = options.length - 1;
    else nextIndex = (index + forward + options.length) % options.length;

    onValueChange(options[nextIndex].value);
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl bg-surface-2/80 p-1 ring-1 ring-foreground/[0.06]",
        className,
      )}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "relative inline-flex items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap transition-[color,background-color,box-shadow] duration-200 outline-none after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              size === "sm" ? "h-8 px-2.5 text-xs" : "h-9 px-3 text-caption",
              active
                ? "bg-card text-foreground shadow-soft ring-1 ring-foreground/[0.06]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
