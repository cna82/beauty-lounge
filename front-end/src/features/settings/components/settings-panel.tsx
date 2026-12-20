"use client";

import { useState } from "react";
import {
  CalendarClock,
  Clock,
  Globe2,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { NativeSelect } from "@/components/native-select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { FormField, FormSection } from "@/components/form/form-layout";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { cn } from "@/lib/utils";
import { useResetSettings, useSettings, useUpdateSettings } from "../hooks";
import type { OperationalSettings, OperationalSettingsPayload } from "../types";

type FormState = Record<keyof OperationalSettings, string>;
type FormErrors = Partial<Record<keyof OperationalSettings, string>>;

const TIMEZONES = [
  { value: "Asia/Tehran", label: "تهران (Asia/Tehran)" },
  { value: "Asia/Dubai", label: "دبی (Asia/Dubai)" },
  { value: "Asia/Kabul", label: "کابل (Asia/Kabul)" },
  { value: "Asia/Baghdad", label: "بغداد (Asia/Baghdad)" },
  { value: "Europe/Istanbul", label: "استانبول (Europe/Istanbul)" },
  { value: "UTC", label: "UTC" },
  { value: "Europe/London", label: "لندن (Europe/London)" },
  { value: "America/New_York", label: "نیویورک (America/New_York)" },
  { value: "Asia/Tokyo", label: "توکیو (Asia/Tokyo)" },
];

const NUMBER_RULES: Record<
  Exclude<keyof OperationalSettings, "timezone">,
  { min: number; max: number; unit: string }
> = {
  slot_duration_minutes: { min: 5, max: 240, unit: "دقیقه" },
  booking_window_days: { min: 0, max: 365, unit: "روز" },
  buffer_time_minutes: { min: 0, max: 240, unit: "دقیقه" },
  min_cancel_before_minutes: { min: 0, max: 10080, unit: "دقیقه" },
  min_reschedule_before_minutes: { min: 0, max: 10080, unit: "دقیقه" },
  otp_expiration_seconds: { min: 30, max: 3600, unit: "ثانیه" },
  otp_max_attempts: { min: 1, max: 20, unit: "بار" },
  otp_resend_cooldown_seconds: { min: 0, max: 3600, unit: "ثانیه" },
};

function toForm(settings: OperationalSettings): FormState {
  return {
    slot_duration_minutes: String(settings.slot_duration_minutes),
    booking_window_days: String(settings.booking_window_days),
    min_cancel_before_minutes: String(settings.min_cancel_before_minutes),
    min_reschedule_before_minutes: String(settings.min_reschedule_before_minutes),
    buffer_time_minutes: String(settings.buffer_time_minutes),
    timezone: settings.timezone,
    otp_expiration_seconds: String(settings.otp_expiration_seconds),
    otp_max_attempts: String(settings.otp_max_attempts),
    otp_resend_cooldown_seconds: String(settings.otp_resend_cooldown_seconds),
  };
}

function toPayload(form: FormState): OperationalSettingsPayload {
  return {
    slot_duration_minutes: Number(form.slot_duration_minutes),
    booking_window_days: Number(form.booking_window_days),
    min_cancel_before_minutes: Number(form.min_cancel_before_minutes),
    min_reschedule_before_minutes: Number(form.min_reschedule_before_minutes),
    buffer_time_minutes: Number(form.buffer_time_minutes),
    timezone: form.timezone,
    otp_expiration_seconds: Number(form.otp_expiration_seconds),
    otp_max_attempts: Number(form.otp_max_attempts),
    otp_resend_cooldown_seconds: Number(form.otp_resend_cooldown_seconds),
  };
}

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};

  for (const [key, rule] of Object.entries(NUMBER_RULES) as [
    keyof typeof NUMBER_RULES,
    (typeof NUMBER_RULES)[keyof typeof NUMBER_RULES],
  ][]) {
    const raw = form[key].trim();
    const value = Number(raw);

    if (raw === "" || !Number.isInteger(value)) {
      errors[key] = "یک عدد صحیح وارد کنید.";
    } else if (value < rule.min || value > rule.max) {
      errors[key] = `مقدار باید بین ${rule.min.toLocaleString("fa-IR")} و ${rule.max.toLocaleString(
        "fa-IR",
      )} باشد.`;
    }
  }

  if (!form.timezone.trim()) {
    errors.timezone = "منطقه زمانی را انتخاب کنید.";
  }

  return errors;
}

function NumberField({
  id,
  label,
  hint,
  unit,
  value,
  error,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  unit: string;
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <FormField label={label} htmlFor={id} hint={hint} error={error}>
      <div className="relative">
        <Input
          id={id}
          inputMode="numeric"
          dir="ltr"
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="pe-16 text-start tabular"
        />
        <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-[0.6875rem] text-muted-foreground">
          {unit}
        </span>
      </div>
    </FormField>
  );
}

function SummaryTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-soft">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[0.65rem] text-muted-foreground">{label}</p>
        <p className="truncate text-caption font-semibold tabular">{value}</p>
      </div>
    </div>
  );
}

function SettingsForm({ settings }: { settings: OperationalSettings }) {
  const update = useUpdateSettings();
  const reset = useResetSettings();
  const initial = toForm(settings);
  const [form, setForm] = useState<FormState>(() => initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [resetOpen, setResetOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const dirty = Object.keys(initial).some(
    (key) => form[key as keyof FormState] !== initial[key as keyof FormState],
  );
  const busy = update.isPending || reset.isPending;

  function setField(key: keyof OperationalSettings, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];

      return next;
    });
    setJustSaved(false);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    update.mutate(toPayload(form), {
      onSuccess: () => {
        setJustSaved(true);
        setErrors({});
      },
    });
  }

  const timezoneOptions = TIMEZONES.some((zone) => zone.value === form.timezone)
    ? TIMEZONES
    : [{ value: form.timezone, label: form.timezone }, ...TIMEZONES];

  const summary = {
    slot: Number(form.slot_duration_minutes) || 0,
    window: Number(form.booking_window_days) || 0,
    cancel: Number(form.min_cancel_before_minutes) || 0,
    buffer: Number(form.buffer_time_minutes) || 0,
  };

  function fa(value: number): string {
    return value.toLocaleString("fa-IR", { useGrouping: false });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryTile
          icon={CalendarClock}
          label="طول هر بازه نوبت"
          value={`${fa(summary.slot)} دقیقه`}
        />
        <SummaryTile icon={Clock} label="افق رزرو" value={`${fa(summary.window)} روز آینده`} />
        <SummaryTile icon={Timer} label="فاصله بین نوبت‌ها" value={`${fa(summary.buffer)} دقیقه`} />
        <SummaryTile icon={Globe2} label="مهلت لغو مشتری" value={`${fa(summary.cancel)} دقیقه`} />
      </div>

      <FormSection
        title="زمان‌بندی نوبت‌ها"
        description="طول هر بازه زمانی، افق رزرو، فاصله بین نوبت‌ها و منطقه زمانی کلینیک"
        icon={CalendarClock}
      >
        <NumberField
          id="s-slot"
          label="مدت هر بازه زمانی"
          hint="شبکه زمانی نوبت‌ها بر اساس این مقدار ساخته می‌شود."
          unit="دقیقه"
          value={form.slot_duration_minutes}
          error={errors.slot_duration_minutes}
          disabled={busy}
          onChange={(value) => setField("slot_duration_minutes", value)}
        />
        <NumberField
          id="s-window"
          label="افق رزرو"
          hint="مشتری تا چند روز آینده می‌تواند نوبت بگیرد."
          unit="روز"
          value={form.booking_window_days}
          error={errors.booking_window_days}
          disabled={busy}
          onChange={(value) => setField("booking_window_days", value)}
        />
        <NumberField
          id="s-buffer"
          label="فاصله زمانی بین نوبت‌ها"
          hint="پس از پایان هر نوبت، این مدت برای آماده‌سازی رزرو نمی‌شود."
          unit="دقیقه"
          value={form.buffer_time_minutes}
          error={errors.buffer_time_minutes}
          disabled={busy}
          onChange={(value) => setField("buffer_time_minutes", value)}
        />
        <FormField
          label="منطقه زمانی کلینیک"
          htmlFor="s-timezone"
          hint="مبنای محاسبه تاریخ، ساعت و بازه‌های رزرو"
          error={errors.timezone}
        >
          <NativeSelect
            id="s-timezone"
            value={form.timezone}
            disabled={busy}
            onChange={(event) => setField("timezone", event.target.value)}
          >
            {timezoneOptions.map((zone) => (
              <option key={zone.value} value={zone.value}>
                {zone.label}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </FormSection>

      <FormSection
        title="قوانین لغو و جابه‌جایی"
        description="حداقل فاصله زمانی قبل از شروع نوبت برای مشتری"
        icon={Clock}
      >
        <NumberField
          id="s-cancel"
          label="حداقل زمان لغو توسط مشتری"
          hint="در فاصله کمتر از این مقدار، لغو توسط مشتری مجاز نیست."
          unit="دقیقه"
          value={form.min_cancel_before_minutes}
          error={errors.min_cancel_before_minutes}
          disabled={busy}
          onChange={(value) => setField("min_cancel_before_minutes", value)}
        />
        <NumberField
          id="s-reschedule"
          label="حداقل زمان جابه‌جایی توسط مشتری"
          hint="در فاصله کمتر از این مقدار، جابه‌جایی توسط مشتری مجاز نیست."
          unit="دقیقه"
          value={form.min_reschedule_before_minutes}
          error={errors.min_reschedule_before_minutes}
          disabled={busy}
          onChange={(value) => setField("min_reschedule_before_minutes", value)}
        />
      </FormSection>

      <FormSection
        title="کد یکبارمصرف پیامکی"
        description="مدت اعتبار، تعداد تلاش مجاز و فاصله ارسال مجدد کد تایید"
        icon={ShieldCheck}
      >
        <NumberField
          id="s-otp-expiry"
          label="مدت اعتبار کد"
          unit="ثانیه"
          value={form.otp_expiration_seconds}
          error={errors.otp_expiration_seconds}
          disabled={busy}
          onChange={(value) => setField("otp_expiration_seconds", value)}
        />
        <NumberField
          id="s-otp-attempts"
          label="حداکثر تلاش برای هر کد"
          unit="بار"
          value={form.otp_max_attempts}
          error={errors.otp_max_attempts}
          disabled={busy}
          onChange={(value) => setField("otp_max_attempts", value)}
        />
        <NumberField
          id="s-otp-resend"
          label="فاصله ارسال مجدد کد"
          unit="ثانیه"
          value={form.otp_resend_cooldown_seconds}
          error={errors.otp_resend_cooldown_seconds}
          disabled={busy}
          onChange={(value) => setField("otp_resend_cooldown_seconds", value)}
        />
      </FormSection>

      <div className="sticky bottom-3 z-[var(--z-sticky)] flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/75 bg-card px-4 py-3 shadow-floating sm:px-5">
        <span className="flex items-center gap-2 text-caption text-muted-foreground">
          <Sparkles
            className={cn("size-4", justSaved ? "text-success" : "text-primary")}
            aria-hidden="true"
          />
          {justSaved
            ? "تغییرات ذخیره شد و بلافاصله در نوبت‌دهی اعمال می‌شود."
            : "تغییرات بلافاصله در نوبت‌دهی، رزرو آنلاین و ورود با کد اعمال می‌شود."}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="ghost" disabled={busy} onClick={() => setResetOpen(true)}>
            <RotateCcw className="size-4" />
            بازگردانی پیش‌فرض
          </Button>
          <Button
            type="submit"
            variant="brand"
            loading={update.isPending}
            disabled={busy || !dirty}
          >
            <Save className="size-4" />
            ذخیره تنظیمات
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="بازگردانی تنظیمات به پیش‌فرض"
        description="همه تنظیمات عملیاتی به مقادیر پیش‌فرض سیستم بازمی‌گردند. این کار قابل بازگشت نیست."
        confirmLabel="بازگردانی"
        tone="destructive"
        loading={reset.isPending}
        onConfirm={() =>
          reset.mutate(undefined, {
            onSuccess: (data) => {
              setForm(toForm(data));
              setErrors({});
              setJustSaved(true);
              setResetOpen(false);
            },
          })
        }
      />
    </form>
  );
}

export function SettingsPanel() {
  const { data, isLoading, isError, refetch } = useSettings();

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "تنظیمات" }]}
        title="تنظیمات"
        description="پیکربندی زمان‌بندی نوبت‌ها، قوانین لغو و جابه‌جایی و ورود با کد یکبارمصرف"
      />

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-20 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-60 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title="دریافت تنظیمات ناموفق بود"
          description="ارتباط با سرور برقرار نشد. دوباره تلاش کنید."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              تلاش مجدد
            </Button>
          }
        />
      ) : data ? (
        <SettingsForm settings={data} />
      ) : null}
    </div>
  );
}
