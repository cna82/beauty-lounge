import { z } from "zod";
import { moneyToNumber } from "@/lib/money";
import type { PersonnelType } from "@/features/personnel/types";
import type { Appointment, AppointmentPayload } from "./types";

/** Line slug → operator personnel type mapping (mirrors the backend). */
export const SERVICE_LINE_PERSONNEL_TYPE: Record<string, PersonnelType> = {
  "laser-hair-removal": "operator",
  facial: "facial",
  "body-contouring": "slimming",
  "filler-rejuvenation": "doctor",
  whitening: "doctor",
};

export const PERSONNEL_TYPE_LABELS: Record<PersonnelType, string> = {
  secretary: "منشی",
  operator: "اپراتور",
  doctor: "پزشک",
  facial: "کارشناس پوست",
  slimming: "کارشناس لاغری",
};

export function personnelTypeForLineSlug(slug?: string | null): PersonnelType | null {
  if (!slug) return null;

  return SERVICE_LINE_PERSONNEL_TYPE[slug] ?? null;
}

/** Raw (string) form values for the appointment block. */
export type AppointmentFormValues = {
  service_line_id: number | null;
  service_ids: number[];
  operator_id: number | null;
  appointment_date: string;
  start_time: string;
  deposit_amount: string;
  deposit_date: string;
  apply_deposit: boolean;
  use_existing_deposit: boolean;
  notes: string;
};

export type AppointmentErrors = Partial<Record<keyof AppointmentFormValues, string>>;

export const emptyAppointmentValues: AppointmentFormValues = {
  service_line_id: null,
  service_ids: [],
  operator_id: null,
  appointment_date: "",
  start_time: "",
  deposit_amount: "",
  deposit_date: "",
  apply_deposit: true,
  use_existing_deposit: false,
  notes: "",
};

/** Whether the user has started filling any appointment field. */
export function hasAppointmentData(values: Partial<AppointmentFormValues>): boolean {
  return Boolean(
    (values.service_ids?.length ?? 0) > 0 ||
    values.operator_id ||
    values.appointment_date ||
    values.start_time ||
    values.deposit_amount ||
    values.deposit_date ||
    values.notes?.trim(),
  );
}

export const appointmentSchema = z.object({
  service_line_id: z.number().int().positive("خط خدمت را انتخاب کنید."),
  service_ids: z.array(z.number().int()).min(1, "حداقل یک خدمت باید انتخاب شود."),
  operator_id: z.number().int().nullable().optional(),
  appointment_date: z.string().min(1, "تاریخ نوبت را انتخاب کنید."),
  start_time: z.string().min(1, "ساعت نوبت را انتخاب کنید."),
  deposit_amount: z.string().regex(/^\d*$/, "مبلغ بیعانه باید عدد باشد."),
  deposit_date: z.string(),
  apply_deposit: z.boolean(),
  use_existing_deposit: z.boolean(),
  notes: z.string(),
});

/** Validate the appointment block and map Zod issues to field errors. */
export function validateAppointmentForm(
  values: AppointmentFormValues,
  options?: { requireLine?: boolean },
): AppointmentErrors {
  const result = appointmentSchema.safeParse(values);
  if (result.success) return {};

  const errors: AppointmentErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in errors)) {
      if (key === "service_line_id" && options?.requireLine === false) continue;
      errors[key as keyof AppointmentErrors] = issue.message;
    }
  }

  return errors;
}

export function buildAppointmentPayload(
  values: AppointmentFormValues,
  options?: {
    serviceLineId?: number | null;
    totalAmount?: number;
    customerId?: number;
  },
): AppointmentPayload {
  return {
    ...(options?.customerId ? { customer_id: options.customerId } : {}),
    service_line_id: options?.serviceLineId ?? values.service_line_id ?? null,
    operator_id: values.operator_id || null,
    service_ids: values.service_ids,
    appointment_date: values.appointment_date,
    start_time: values.start_time,
    ...(options?.totalAmount !== undefined ? { total_amount: options.totalAmount } : {}),
    deposit_amount: moneyToNumber(values.deposit_amount),
    deposit_date: values.deposit_date || null,
    apply_deposit: values.apply_deposit,
    use_existing_deposit: values.use_existing_deposit,
    notes: values.notes.trim() || null,
  };
}

/** Remaining (unapplied and unconsumed) deposit credit for a customer. */
export function availableDepositAmount(appointments: Appointment[]): number {
  return appointments
    .filter((appointment) => !appointment.apply_deposit && !appointment.deposit_consumed_by_id)
    .reduce((sum, appointment) => sum + appointment.deposit_amount, 0);
}

/** Amount still payable for a single appointment after the deposit decision. */
export function payableAmount(total: number, deposit: number, applyDeposit: boolean): number {
  if (!applyDeposit) return total;

  return Math.max(0, total - deposit);
}
