"use client";

import { useEffect } from "react";
import { CalendarCheck, Clock, Loader2, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MoneyInput } from "@/components/ui/money-input";
import { MultiSelect } from "@/components/ui/multi-select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { FormField } from "@/components/form/form-layout";
import { formatDuration, formatToman } from "@/lib/format";
import { toPersianDigits } from "@/lib/digits";
import { moneyToNumber } from "@/lib/money";
import type { Personnel } from "@/features/personnel/types";
import { usePersonnelList } from "@/features/personnel/hooks";
import type { ServiceLine } from "@/features/services/types";
import { useServices } from "@/features/services/hooks";
import { useAdminAvailability } from "../hooks";
import {
  PERSONNEL_TYPE_LABELS,
  payableAmount,
  personnelTypeForLineSlug,
  type AppointmentErrors,
  type AppointmentFormValues,
} from "../schema";

/**
 * Shared appointment block: service line, that line's services, optional
 * operator matching the line's personnel type, Jalali date, availability
 * slots, auto-calculated total with Persian words, deposit decision and notes.
 */
export function AppointmentFields({
  values,
  onChange,
  errors = {},
  lines,
  linesLoading = false,
  availableDeposit = 0,
  disabled = false,
  idPrefix = "appt",
  excludeAppointmentId,
}: {
  values: AppointmentFormValues;
  onChange: (patch: Partial<AppointmentFormValues>) => void;
  errors?: AppointmentErrors;
  lines: ServiceLine[];
  linesLoading?: boolean;
  availableDeposit?: number;
  disabled?: boolean;
  idPrefix?: string;
  excludeAppointmentId?: number;
}) {
  const lineId = values.service_line_id ?? 0;
  const selectedLine = lines.find((line) => line.id === lineId) ?? null;
  const lineKey = lines.map((line) => line.id).join(",");

  useEffect(() => {
    if (lines.length === 0) return;

    const isValid =
      values.service_line_id !== null && lines.some((line) => line.id === values.service_line_id);
    if (isValid) return;

    const preferred =
      lines.find((line) => personnelTypeForLineSlug(line.slug) !== null) ?? lines[0];
    onChange({
      service_line_id: preferred.id,
      service_ids: [],
      operator_id: null,
      start_time: "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineKey]);

  const { data: servicesData, isLoading: servicesLoading } = useServices(
    { service_line_id: lineId, is_active: true, per_page: 100 },
    { enabled: lineId > 0 },
  );
  const services = servicesData?.data ?? [];

  const { data: personnelData, isLoading: personnelLoading } = usePersonnelList({
    per_page: 100,
    sort_by: "name",
  });
  const mappedType = personnelTypeForLineSlug(selectedLine?.slug);
  const operators: Personnel[] = (personnelData?.data ?? []).filter(
    (person) => mappedType !== null && person.type === mappedType,
  );

  const availabilityParams = {
    service_line_id: lineId,
    appointment_date: values.appointment_date,
    service_ids: values.service_ids,
    ...(values.operator_id ? { operator_id: values.operator_id } : {}),
    ...(excludeAppointmentId ? { exclude_appointment_id: excludeAppointmentId } : {}),
  };
  const availability = useAdminAvailability(availabilityParams, {
    enabled: lineId > 0 && Boolean(values.appointment_date) && values.service_ids.length > 0,
  });

  const selectedServices = services.filter((service) => values.service_ids.includes(service.id));
  const total = selectedServices.reduce((sum, service) => sum + service.price, 0);
  const duration = selectedServices.reduce((sum, service) => sum + service.duration_minutes, 0);
  const deposit = moneyToNumber(values.deposit_amount);
  const payable = payableAmount(total, deposit, values.apply_deposit);

  const lineOptions = lines.map((line) => {
    const type = personnelTypeForLineSlug(line.slug);

    return {
      value: line.id,
      label: line.name,
      description: type ? `اپراتور: ${PERSONNEL_TYPE_LABELS[type]}` : "خط تاریخی / غیرفعال",
      disabled: !type,
    };
  });

  const serviceOptions = services.map((service) => ({
    value: service.id,
    label: service.name,
    description: `${formatToman(service.price)} — ${formatDuration(service.duration_minutes)}`,
  }));

  const operatorOptions = operators.map((operator) => ({
    value: operator.id,
    label: operator.full_name,
    description: operator.phones?.[0]?.phone ?? operator.national_id ?? undefined,
  }));

  function handleLineChange(next: number | null) {
    onChange({
      service_line_id: next,
      service_ids: [],
      operator_id: null,
      start_time: "",
    });
  }

  function useExistingDeposit() {
    onChange({
      deposit_amount: String(availableDeposit),
      apply_deposit: true,
      use_existing_deposit: true,
    });
  }

  const slots = availability.data?.slots ?? [];
  const availabilityReason = availability.data?.reason_label;

  return (
    <div className="col-span-full space-y-4 rounded-2xl border border-border/70 bg-surface-1/55 p-4 sm:p-5">
      <div className="flex items-start gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <CalendarCheck className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="font-heading text-sm font-semibold">نوبت و خدمات</h3>
          <p className="mt-0.5 text-[0.75rem] leading-5 text-muted-foreground">
            خط خدمت را انتخاب کنید، خدمات مورد نظر را از همان خط بگزینید، اپراتور را در صورت نیاز
            مشخص کنید و یکی از زمان‌های آزاد را انتخاب نمایید.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="خط خدمت"
          htmlFor={`${idPrefix}-line`}
          required
          error={errors.service_line_id}
        >
          <SearchableSelect
            id={`${idPrefix}-line`}
            options={lineOptions}
            value={values.service_line_id}
            onChange={handleLineChange}
            placeholder="انتخاب خط خدمت"
            searchPlaceholder="جست‌وجوی خط خدمت..."
            emptyMessage={linesLoading ? "در حال بارگذاری..." : "خط خدمتی برای انتخاب موجود نیست."}
            loading={linesLoading}
            disabled={disabled || lineOptions.length <= 1}
            invalid={Boolean(errors.service_line_id)}
          />
        </FormField>

        <FormField
          label="خدمات نوبت"
          htmlFor={`${idPrefix}-services`}
          required
          error={errors.service_ids}
        >
          <MultiSelect
            id={`${idPrefix}-services`}
            options={serviceOptions}
            value={values.service_ids}
            onChange={(next) => onChange({ service_ids: next, start_time: "" })}
            placeholder="انتخاب خدمات نوبت"
            searchPlaceholder="جست‌وجوی خدمات..."
            emptyMessage={
              !lineId
                ? "ابتدا خط خدمت را انتخاب کنید."
                : servicesLoading
                  ? "در حال بارگذاری..."
                  : "خدمتی برای این خط ثبت نشده است."
            }
            loading={servicesLoading}
            disabled={disabled || !lineId}
            invalid={Boolean(errors.service_ids)}
          />
        </FormField>

        <FormField
          label="اپراتور (اختیاری)"
          htmlFor={`${idPrefix}-operator`}
          error={errors.operator_id}
          hint={
            mappedType
              ? `فقط ${PERSONNEL_TYPE_LABELS[mappedType]}‌های این خط نمایش داده می‌شوند.`
              : selectedLine
                ? "برای این خط اپراتور تعریف نشده است."
                : "ابتدا خط خدمت را انتخاب کنید."
          }
        >
          <SearchableSelect
            id={`${idPrefix}-operator`}
            options={operatorOptions}
            value={values.operator_id}
            onChange={(next) => onChange({ operator_id: next, start_time: "" })}
            placeholder="انتخاب اپراتور (اختیاری)"
            searchPlaceholder="جست‌وجوی اپراتور..."
            emptyMessage={
              personnelLoading
                ? "در حال بارگذاری..."
                : mappedType
                  ? "اپراتوری برای این خط موجود نیست."
                  : "برای این خط اپراتور تعریف نشده است."
            }
            loading={personnelLoading}
            disabled={disabled || !mappedType}
            invalid={Boolean(errors.operator_id)}
          />
        </FormField>

        <FormField
          label="تاریخ نوبت"
          htmlFor={`${idPrefix}-date`}
          required
          error={errors.appointment_date}
        >
          <JalaliDatePicker
            id={`${idPrefix}-date`}
            value={values.appointment_date}
            onChange={(next) => onChange({ appointment_date: next, start_time: "" })}
            placeholder="انتخاب تاریخ نوبت"
            disabled={disabled}
            invalid={Boolean(errors.appointment_date)}
          />
        </FormField>

        <FormField
          label="ساعت نوبت"
          htmlFor={`${idPrefix}-time`}
          required
          error={errors.start_time}
          className="sm:col-span-2"
        >
          {!lineId || !values.appointment_date || values.service_ids.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-card/40 px-3 py-3 text-[0.75rem] text-muted-foreground">
              برای مشاهده زمان‌های آزاد، خط خدمت، خدمات و تاریخ را انتخاب کنید.
            </p>
          ) : availability.isLoading ? (
            <p className="flex items-center gap-2 rounded-lg border border-border bg-card/50 px-3 py-3 text-[0.75rem] text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              در حال دریافت زمان‌های آزاد...
            </p>
          ) : availability.isError ? (
            <p className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-3 text-[0.75rem] text-destructive">
              دریافت زمان‌های آزاد ناموفق بود. دوباره تلاش کنید.
            </p>
          ) : availability.data && !availability.data.available ? (
            <p className="rounded-lg border border-dashed border-border bg-card/40 px-3 py-3 text-[0.75rem] text-muted-foreground">
              {availabilityReason ?? "برای این تاریخ زمان آزادی موجود نیست."}
            </p>
          ) : slots.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-card/40 px-3 py-3 text-[0.75rem] text-muted-foreground">
              {availabilityReason ?? "زمان آزادی موجود نیست."}
            </p>
          ) : (
            <div
              id={`${idPrefix}-time`}
              role="radiogroup"
              aria-label="ساعت نوبت"
              className="grid max-h-40 grid-cols-3 gap-2 overflow-y-auto pe-1 sm:grid-cols-5"
            >
              {slots.map((slot) => {
                const selected = values.start_time === slot.start_time;

                return (
                  <button
                    key={slot.start_time}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={disabled}
                    onClick={() => onChange({ start_time: slot.start_time })}
                    className={
                      selected
                        ? "flex h-9 items-center justify-center gap-1 rounded-lg border border-primary bg-primary text-caption font-medium text-primary-foreground"
                        : "flex h-9 items-center justify-center gap-1 rounded-lg border border-border bg-card text-caption transition-colors hover:border-primary/40 disabled:opacity-50"
                    }
                  >
                    <Clock className="size-3.5 opacity-70" aria-hidden="true" />
                    <span className="tabular">{toPersianDigits(slot.start_time)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </FormField>

        <FormField
          label="مجموع (محاسبه خودکار)"
          htmlFor={`${idPrefix}-total`}
          hint={
            selectedServices.length > 0
              ? `مدت زمان: ${formatDuration(duration)}`
              : "با انتخاب خدمات، مبلغ و مدت زمان محاسبه می‌شود."
          }
        >
          <MoneyInput
            id={`${idPrefix}-total`}
            value={total > 0 ? String(total) : ""}
            onValueChange={() => undefined}
            disabled
            placeholder="۰"
          />
        </FormField>

        <FormField
          label="بیعانه (اختیاری)"
          htmlFor={`${idPrefix}-deposit`}
          error={errors.deposit_amount}
        >
          <div className="space-y-2.5">
            <MoneyInput
              id={`${idPrefix}-deposit`}
              value={values.deposit_amount}
              onValueChange={(next) =>
                onChange({ deposit_amount: next, use_existing_deposit: false })
              }
              showWords={false}
              disabled={disabled}
              placeholder="مبلغ بیعانه"
            />

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border/60 bg-card/60 px-2.5 py-2 text-[0.75rem] leading-5">
              <Checkbox
                checked={values.apply_deposit}
                disabled={disabled}
                onCheckedChange={(checked) =>
                  onChange({
                    apply_deposit: Boolean(checked),
                    ...(checked ? {} : { use_existing_deposit: false }),
                  })
                }
                aria-label="بیعانه برای این نوبت مصرف شود"
                className="mt-0.5"
              />
              <span>
                <span className="font-medium text-foreground">بیعانه برای این نوبت مصرف شود</span>
                <span className="block text-muted-foreground">
                  تیک‌خورده: از مبلغ کل کسر می‌شود. بدون تیک: بیعانه برای نوبت‌های بعدی نگه داشته
                  می‌شود.
                </span>
              </span>
            </label>

            {availableDeposit > 0 ? (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-2 text-[0.75rem]">
                <Wallet className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  بیعانه قابل استفاده از نوبت‌های قبل:{" "}
                  <b className="tabular">{formatToman(availableDeposit)}</b>
                </span>
                {values.use_existing_deposit ? (
                  <Badge variant="success">مصرف شد</Badge>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={disabled}
                    onClick={useExistingDeposit}
                  >
                    استفاده از بیعانه
                  </Button>
                )}
              </div>
            ) : null}
          </div>
        </FormField>

        <FormField label="تاریخ پرداخت بیعانه" htmlFor={`${idPrefix}-deposit-date`}>
          <JalaliDatePicker
            id={`${idPrefix}-deposit-date`}
            value={values.deposit_date}
            onChange={(next) => onChange({ deposit_date: next })}
            placeholder="انتخاب تاریخ بیعانه"
            disabled={disabled}
          />
        </FormField>

        <div className="rounded-lg border border-border/60 bg-card/75 p-3 text-caption sm:col-span-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              مبلغ کل: <b className="tabular">{formatToman(total)}</b>
            </span>
            {deposit > 0 ? (
              <span>
                بیعانه: <b className="tabular">{formatToman(deposit)}</b>
              </span>
            ) : null}
            {values.apply_deposit ? (
              <span className="text-primary">
                باقی‌مانده پرداختنی: <b className="tabular">{formatToman(payable)}</b>
              </span>
            ) : (
              <span>
                مبلغ قابل پرداخت: <b className="tabular">{formatToman(total)}</b>
                {deposit > 0 ? (
                  <Badge variant="muted" className="ms-2">
                    بیعانه برای نوبت‌های بعدی نگه داشته می‌شود
                  </Badge>
                ) : null}
              </span>
            )}
          </div>
          {values.apply_deposit && deposit > total && total > 0 ? (
            <p className="mt-2 text-[0.75rem] text-warning-foreground dark:text-warning">
              مبلغ بیعانه از مبلغ کل بیشتر است؛ مبلغ قابل پرداخت صفر در نظر گرفته می‌شود.
            </p>
          ) : null}
        </div>

        <FormField label="توضیحات نوبت" htmlFor={`${idPrefix}-notes`} error={errors.notes} full>
          <Textarea
            id={`${idPrefix}-notes`}
            rows={3}
            value={values.notes}
            disabled={disabled}
            onChange={(event) => onChange({ notes: event.target.value })}
            placeholder="هر توضیح یا یادداشت لازم برای این نوبت"
          />
        </FormField>
      </div>
    </div>
  );
}
