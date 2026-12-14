import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const alertVariants = cva(
  "relative grid w-full grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 rounded-xl border px-4 py-3.5 text-sm shadow-2xs has-data-[slot=alert-action]:grid-cols-[auto_1fr_auto]",
  {
    variants: {
      variant: {
        default: "border-border bg-card text-card-foreground",
        info: "border-info/25 bg-info/[0.07] text-foreground [&_[data-slot=alert-icon]]:text-info",
        success:
          "border-success/25 bg-success/[0.07] text-foreground [&_[data-slot=alert-icon]]:text-success",
        warning:
          "border-warning/30 bg-warning/[0.09] text-foreground [&_[data-slot=alert-icon]]:text-warning",
        destructive:
          "border-destructive/25 bg-destructive/[0.06] text-foreground [&_[data-slot=alert-icon]]:text-destructive",
        gold: "border-gold/30 bg-gold/[0.08] text-foreground [&_[data-slot=alert-icon]]:text-gold",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Alert({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertIcon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-icon"
      className={cn("mt-0.5 flex size-5 items-center justify-center [&_svg]:size-4", className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 font-medium tracking-tight", className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 text-caption text-muted-foreground", className)}
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("col-start-3 row-span-2 self-center", className)}
      {...props}
    />
  );
}

export { Alert, AlertIcon, AlertTitle, AlertDescription, AlertAction, alertVariants };
