"use client";

import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Titled section of a form. Groups related fields into a single card. */
export function FormSection({
  title,
  description,
  icon: Icon,
  children,
  className,
  contentClassName,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <Card className={cn("overflow-visible", className)}>
      <CardHeader className="flex flex-row items-start gap-3">
        {Icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        ) : null}
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription className="mt-1">{description}</CardDescription> : null}
        </div>
      </CardHeader>
      <CardContent className={cn("grid gap-4 sm:grid-cols-2", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}

/** Labelled field wrapper with inline error and helper text. */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
  full,
}: {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
  /** Span the full width of the section grid. */
  full?: boolean;
}) {
  return (
    <div className={cn("space-y-2", full && "sm:col-span-2", className)}>
      {label ? (
        <Label htmlFor={htmlFor} className="text-caption text-muted-foreground">
          {label}
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
      ) : null}
      {children}
      {error ? (
        <p className="text-[0.75rem] font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[0.75rem] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/** Sticky action bar so long forms are always saveable. */
export function FormActions({
  onCancel,
  cancelLabel = "انصراف",
  submitLabel = "ذخیره",
  submitting,
  disabled,
  extra,
}: {
  onCancel: () => void;
  cancelLabel?: string;
  submitLabel?: string;
  submitting?: boolean;
  disabled?: boolean;
  extra?: React.ReactNode;
}) {
  return (
    <div className="sticky bottom-3 z-[var(--z-sticky)] flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/75 bg-card px-4 py-3 shadow-floating">
      <span className="text-caption text-muted-foreground">
        {extra ?? "پس از ذخیره به فهرست بازمی‌گردید."}
      </span>
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          {cancelLabel}
        </Button>
        <Button type="submit" variant="brand" loading={submitting} disabled={disabled}>
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
