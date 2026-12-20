"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ServiceLine } from "@/features/services/types";
import { useCreateAppointment } from "../hooks";
import {
  buildAppointmentPayload,
  emptyAppointmentValues,
  validateAppointmentForm,
  type AppointmentErrors,
  type AppointmentFormValues,
} from "../schema";
import { AppointmentFields } from "./appointment-fields";

/**
 * Standalone "new appointment" form used on the edit-customer page to add
 * another appointment to an existing customer (with access to leftover deposit).
 */
export function NewAppointmentPanel({
  customerId,
  lines,
  linesLoading = false,
  defaultLineId = null,
  availableDeposit = 0,
  onCancel,
  onCreated,
}: {
  customerId: number;
  lines: ServiceLine[];
  linesLoading?: boolean;
  defaultLineId?: number | null;
  availableDeposit?: number;
  onCancel: () => void;
  onCreated?: () => void;
}) {
  const create = useCreateAppointment();
  const [values, setValues] = useState<AppointmentFormValues>({
    ...emptyAppointmentValues,
    service_line_id: defaultLineId,
  });
  const [errors, setErrors] = useState<AppointmentErrors>({});

  function handleChange(patch: Partial<AppointmentFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(patch) as (keyof AppointmentFormValues)[]) {
        delete next[key];
      }

      return next;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateAppointmentForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    create.mutate(buildAppointmentPayload(values, { customerId }), {
      onSuccess: () => {
        setValues({ ...emptyAppointmentValues, service_line_id: defaultLineId });
        setErrors({});
        onCreated?.();
      },
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="col-span-full space-y-3 rounded-xl border border-primary/25 bg-primary/[0.035] p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-sm font-semibold">نوبت جدید</h3>
          <p className="mt-0.5 text-[0.75rem] text-muted-foreground">
            نوبت جدید برای این مشتری با امکان استفاده از بیعانه‌های قبلی ثبت می‌شود.
          </p>
        </div>
      </div>

      <AppointmentFields
        values={values}
        onChange={handleChange}
        errors={errors}
        lines={lines}
        linesLoading={linesLoading}
        availableDeposit={availableDeposit}
        disabled={create.isPending}
        idPrefix="new-appt"
      />

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={create.isPending}
          onClick={onCancel}
        >
          انصراف
        </Button>
        <Button type="submit" variant="brand" size="sm" loading={create.isPending}>
          ثبت نوبت
        </Button>
      </div>
    </form>
  );
}
