"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "cn";

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid gap-2.5", className)}
      {...props}
    />
  );
}

function Radio({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio"
      className={cn(
        "peer relative inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-input bg-card shadow-2xs transition-[color,background-color,border-color,box-shadow] duration-150 outline-none after:absolute after:-inset-2.5 after:content-[''] focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/25 data-checked:border-primary",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-indicator"
        className="flex size-full items-center justify-center data-unchecked:hidden"
      >
        <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

export { Radio, RadioGroup };
