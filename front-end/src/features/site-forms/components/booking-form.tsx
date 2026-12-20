"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCheck,
  Clock,
  Loader2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { buttonClass } from "@/components/site/primitives";
import { bookingHorizonDays, bookingSteps } from "@/config/booking";
import { siteConfig } from "@/config/site";
import { toPersianDigits } from "@/lib/digits";
import { formatDuration, formatJalaliDate, formatToman } from "@/lib/format";
import { usePublicAvailability, usePublicServices } from "@/features/appointments/hooks";
import { bookingSchema, normalizePhone, type BookingValues } from "../schema";
import { FormApiError, postForm } from "../api";

type SuccessResponse = {
  id?: number;
  message?: string;
};

type FormErrors = Partial<
  Record<"services" | "date" | "time" | "name" | "phone" | "notes" | "consent", string>
>;

type Summary = {
  lineTitle: string;
  serviceNames: string[];
  date: string;
  time: string;
  name: string;
  total: number;
};

function isoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function BookingForm() {
  const uid = useId();
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedLineId, setSelectedLineId] = useState<number | null>(null);
  const [serviceIds, setServiceIds] = useState<number[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const {
    data: publicServices,
    isLoading: servicesLoading,
    isError: servicesError,
    refetch,
  } = usePublicServices();

  const lineGroups = useMemo(() => {
    const groups = new Map<
      number,
      {
        id: number;
        title: string;
        slug: string;
        services: NonNullable<typeof publicServices>;
      }
    >();

    for (const service of publicServices ?? []) {
      const existing = groups.get(service.service_line.id);
      if (existing) {
        existing.services.push(service);
      } else {
        groups.set(service.service_line.id, {
          id: service.service_line.id,
          title: service.service_line.title,
          slug: service.service_line.slug,
          services: [service],
        });
      }
    }

    return Array.from(groups.values());
  }, [publicServices]);

  const selectedLine = lineGroups.find((group) => group.id === selectedLineId) ?? null;
  const selectedServices = (publicServices ?? []).filter((service) =>
    serviceIds.includes(service.id),
  );
  const total = selectedServices.reduce((sum, service) => sum + service.price, 0);
  const totalDuration = selectedServices.reduce(
    (sum, service) => sum + service.duration_minutes,
    0,
  );

  const minDate = useMemo(() => isoDate(new Date()), []);
  const maxDate = useMemo(() => {
    const max = new Date();
    max.setDate(max.getDate() + bookingHorizonDays);

    return isoDate(max);
  }, []);

  const availability = usePublicAvailability(
    {
      service_line_id: selectedLineId ?? 0,
      appointment_date: date,
      service_ids: serviceIds,
    },
    {
      enabled: Boolean(selectedLineId) && date !== "" && serviceIds.length > 0,
    },
  );

  function clearError(key: keyof FormErrors) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];

      return next;
    });
  }

  function selectLine(lineId: number) {
    if (lineId === selectedLineId) return;
    setSelectedLineId(lineId);
    setServiceIds([]);
    setTime("");
    setErrors((current) => {
      const next = { ...current };
      delete next.services;
      delete next.time;

      return next;
    });
  }

  function toggleService(serviceId: number, checked: boolean) {
    setServiceIds((current) =>
      checked
        ? current.includes(serviceId)
          ? current
          : [...current, serviceId]
        : current.filter((id) => id !== serviceId),
    );
    setTime("");
    clearError("services");
    clearError("time");
  }

  function goNext() {
    if (step === 0) {
      if (!selectedLineId) {
        setErrors((current) => ({ ...current, services: "خط خدمت را انتخاب کنید." }));
        return;
      }
      if (serviceIds.length === 0) {
        setErrors((current) => ({
          ...current,
          services: "حداقل یک خدمت را انتخاب کنید.",
        }));
        return;
      }
      setStep(1);
      return;
    }

    if (step === 1) {
      const nextErrors: FormErrors = {};
      if (!date) nextErrors.date = "تاریخ نوبت را انتخاب کنید.";
      if (!time) nextErrors.time = "ساعت نوبت را انتخاب کنید.";
      if (Object.keys(nextErrors).length > 0) {
        setErrors((current) => ({ ...current, ...nextErrors }));
        return;
      }
      setStep(2);
    }
  }

  async function onSubmit() {
    setServerError(null);

    const parsed = bookingSchema.safeParse({
      service_ids: serviceIds,
      date,
      time,
      name,
      phone,
      notes,
      consent,
      website,
    });

    if (!parsed.success) {
      const nextErrors: FormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "service_ids") nextErrors.services ??= issue.message;
        else if (
          key === "date" ||
          key === "time" ||
          key === "name" ||
          key === "phone" ||
          key === "consent"
        ) {
          nextErrors[key] ??= issue.message;
        }
      }
      setErrors(nextErrors);

      return;
    }

    const values: BookingValues = parsed.data;
    setSubmitting(true);

    try {
      await postForm<SuccessResponse>("/api/v1/public/appointments", {
        service_line_id: selectedLineId,
        service_ids: values.service_ids,
        appointment_date: values.date,
        start_time: values.time,
        name: values.name,
        phone: normalizePhone(values.phone),
        notes: values.notes?.trim() || null,
        consent: values.consent,
        website: values.website ?? "",
      });

      toast.success("نوبت شما با موفقیت ثبت شد.");

      setSummary({
        lineTitle: selectedLine?.title ?? "",
        serviceNames: selectedServices.map((service) => service.title),
        date: values.date,
        time: values.time,
        name: values.name,
        total,
      });
      setSent(true);
      setStep(0);
      setServiceIds([]);
      setDate("");
      setTime("");
      setName("");
      setPhone("");
      setNotes("");
      setConsent(false);
      setWebsite("");
      setErrors({});
    } catch (error) {
      const message =
        error instanceof FormApiError
          ? error.message
          : "ثبت نوبت ناموفق بود. لطفاً دوباره تلاش کنید.";

      setServerError(message);
      toast.error(message);

      if (error instanceof FormApiError) {
        const mapped: FormErrors = {};
        for (const [key, fieldMessage] of Object.entries(error.fieldErrors)) {
          if (key === "service_ids" || key.startsWith("service_ids.")) {
            mapped.services ??= fieldMessage;
          } else if (key === "appointment_date") {
            mapped.date ??= fieldMessage;
          } else if (key === "start_time") {
            mapped.time ??= fieldMessage;
          } else if (key === "name" || key === "phone" || key === "consent") {
            mapped[key] ??= fieldMessage;
          }
        }
        setErrors(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (sent && summary) {
    return (
      <div className="card-soft flex flex-col gap-5 rounded-[1.6rem] p-7 md:p-9">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="bg-sage-soft text-jade-deep flex size-14 items-center justify-center rounded-full">
            <CheckCheck aria-hidden="true" className="size-6" />
          </span>
          <h2 className="display text-jade-deep text-[1.35rem]">نوبت شما ثبت شد</h2>
          <p className="max-w-md text-[0.82rem] leading-7 text-muted-foreground">
            نوبت شما با موفقیت رزرو شد. اپراتور پس از بررسی توسط کلینیک به نوبت شما اختصاص می‌یابد و
            در صورت تغییر یا لغو، به شما اطلاع داده می‌شود.
          </p>
        </div>

        <dl className="border-ink/8 bg-cream/60 grid gap-3 rounded-[1.2rem] border p-5 text-[0.8rem]">
          <div className="border-ink/8 flex items-center justify-between gap-3 border-b pb-2.5">
            <dt className="text-muted-foreground">خط خدمت</dt>
            <dd className="text-jade-deep font-semibold">{summary.lineTitle}</dd>
          </div>
          <div className="border-ink/8 flex items-center justify-between gap-3 border-b pb-2.5">
            <dt className="text-muted-foreground">خدمات</dt>
            <dd className="text-jade-deep text-end font-semibold">
              {summary.serviceNames.join("، ")}
            </dd>
          </div>
          <div className="border-ink/8 flex items-center justify-between gap-3 border-b pb-2.5">
            <dt className="text-muted-foreground">تاریخ</dt>
            <dd className="text-jade-deep font-semibold">
              {formatJalaliDate(`${summary.date}T00:00:00`)}
            </dd>
          </div>
          <div className="border-ink/8 flex items-center justify-between gap-3 border-b pb-2.5">
            <dt className="text-muted-foreground">ساعت</dt>
            <dd className="text-jade-deep font-semibold">{toPersianDigits(summary.time)}</dd>
          </div>
          <div className="border-ink/8 flex items-center justify-between gap-3 border-b pb-2.5">
            <dt className="text-muted-foreground">نام</dt>
            <dd className="text-jade-deep font-semibold">{summary.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">مبلغ کل</dt>
            <dd className="text-jade-deep font-semibold tabular">{formatToman(summary.total)}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap justify-center gap-2.5">
          <a href={`tel:${siteConfig.contact.phone}`} className={buttonClass("jade", "sm")}>
            تماس با کلینیک
          </a>
          <button
            type="button"
            onClick={() => setSent(false)}
            className={buttonClass("outline", "sm")}
          >
            ثبت نوبت دیگر
          </button>
          <Link href="/" className={buttonClass("outline", "sm")}>
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="card-soft rounded-[1.6rem] p-6 md:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        if (step < 2) {
          goNext();
        } else {
          void onSubmit();
        }
      }}
    >
      {/* Stepper */}
      <ol className="mb-7 flex items-center gap-2" aria-label="مراحل رزرو">
        {bookingSteps.map((item, index) => (
          <li key={item.id} className={cn("flex items-center gap-2", index < 2 && "flex-1")}>
            <span
              className="step-dot border-ink/12 bg-paper text-jade-deep flex size-8 shrink-0 items-center justify-center rounded-full border text-[0.72rem] font-semibold"
              data-active={step === index}
              data-done={step > index}
              aria-current={step === index ? "step" : undefined}
            >
              {step > index ? (
                <Check aria-hidden="true" className="size-3.5" />
              ) : (
                toPersianDigits(index + 1)
              )}
            </span>
            <span className="hidden flex-col sm:flex">
              <span
                className={cn(
                  "text-[0.74rem] font-semibold",
                  step === index ? "text-jade-deep" : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
              <span className="text-[0.62rem] text-muted-foreground/80">{item.hint}</span>
            </span>
            {index < 2 ? <span className="step-line" data-done={step > index} /> : null}
          </li>
        ))}
      </ol>

      {/* Step 1 — service line and services */}
      {step === 0 ? (
        <div>
          <h2 className="display text-jade-deep text-[1.2rem]">خدمات مورد نظر را انتخاب کنید</h2>
          <p className="mt-1 text-[0.76rem] leading-6 text-muted-foreground">
            ابتدا خط خدمت را انتخاب کنید، سپس یک یا چند خدمت از همان خط را بگزینید. مدت و مبلغ نوبت
            به‌صورت خودکار محاسبه می‌شود.
          </p>

          {servicesLoading ? (
            <p className="mt-5 flex items-center gap-2 text-[0.78rem] text-muted-foreground">
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              در حال دریافت خدمات...
            </p>
          ) : servicesError ? (
            <div className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-[0.78rem] text-destructive">
              <p>دریافت فهرست خدمات ناموفق بود.</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className={buttonClass("outline", "sm")}
              >
                تلاش مجدد
              </button>
            </div>
          ) : lineGroups.length === 0 ? (
            <p className="border-ink/8 bg-cream/60 mt-5 rounded-xl border px-4 py-3 text-[0.76rem] text-muted-foreground">
              در حال حاضر خدمتی برای رزرو آنلاین فعال نیست. لطفاً با کلینیک تماس بگیرید.
            </p>
          ) : (
            <>
              <div
                className="mt-5 grid gap-2.5 sm:grid-cols-2"
                role="radiogroup"
                aria-label="خط خدمت"
              >
                {lineGroups.map((group) => {
                  const selected = selectedLineId === group.id;

                  return (
                    <label
                      key={group.id}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors",
                        selected
                          ? "border-jade bg-sage-soft/45 shadow-[0_14px_28px_-24px_rgba(23,59,49,0.55)]"
                          : "border-ink/10 bg-paper/60 hover:border-jade/35",
                      )}
                    >
                      <input
                        type="radio"
                        name={`${uid}-line`}
                        className="size-4 shrink-0 accent-[var(--site-jade)]"
                        checked={selected}
                        onChange={() => selectLine(group.id)}
                      />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-jade-deep text-[0.84rem] font-semibold">
                          {group.title}
                        </span>
                        <span className="text-[0.68rem] text-muted-foreground">
                          {toPersianDigits(group.services.length)} خدمت
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {selectedLine ? (
                <div className="mt-5">
                  <h3 className="site-label">خدمات {selectedLine.title}</h3>
                  <div className="mt-2 grid gap-2.5">
                    {selectedLine.services.map((service) => {
                      const checked = serviceIds.includes(service.id);

                      return (
                        <label
                          key={service.id}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                            checked
                              ? "border-jade bg-sage-soft/45"
                              : "border-ink/10 bg-paper/60 hover:border-jade/35",
                          )}
                        >
                          <input
                            type="checkbox"
                            className="mt-1 size-4 shrink-0 accent-[var(--site-jade)]"
                            checked={checked}
                            onChange={(event) => toggleService(service.id, event.target.checked)}
                          />
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-jade-deep text-[0.84rem] font-semibold">
                              {service.title}
                            </span>
                            <span className="text-[0.68rem] text-muted-foreground">
                              {formatDuration(service.duration_minutes)} ·{" "}
                              {formatToman(service.price)}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {serviceIds.length > 0 ? (
                <p className="border-ink/8 bg-cream/60 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-[0.76rem]">
                  <span>
                    مجموع: <b className="text-jade-deep tabular">{formatToman(total)}</b>
                  </span>
                  <span className="text-muted-foreground">
                    مدت: {formatDuration(totalDuration)}
                  </span>
                </p>
              ) : null}
            </>
          )}

          {errors.services ? (
            <p role="alert" className="site-error mt-3">
              {errors.services}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Step 2 — date & time */}
      {step === 1 ? (
        <div>
          <h2 className="display text-jade-deep text-[1.2rem]">کدام روز و ساعت مناسب شماست؟</h2>
          <p className="mt-1 text-[0.76rem] leading-6 text-muted-foreground">
            زمان‌های نمایش‌داده‌شده بر اساس ظرفیت واقعی کلینیک، ساعات کاری و نوبت‌های ثبت‌شده محاسبه
            می‌شوند.
          </p>

          <div className="mt-5">
            <label htmlFor={`${uid}-date`} className="site-label">
              تاریخ <span className="text-destructive">*</span>
            </label>
            <div className="jalali-field">
              <JalaliDatePicker
                id={`${uid}-date`}
                value={date}
                min={minDate}
                max={maxDate}
                onChange={(next) => {
                  setDate(next);
                  setTime("");
                  clearError("date");
                  clearError("time");
                }}
                placeholder="انتخاب تاریخ نوبت"
                invalid={Boolean(errors.date)}
              />
            </div>
            {errors.date ? (
              <p role="alert" className="site-error">
                {errors.date}
              </p>
            ) : null}
          </div>

          <fieldset className="mt-5" disabled={!date}>
            <legend className="site-label">
              ساعت نوبت <span className="text-destructive">*</span>
            </legend>

            {!date ? (
              <p className="text-[0.68rem] text-muted-foreground">
                ابتدا تاریخ را انتخاب کنید تا ساعت‌های آزاد نمایش داده شوند.
              </p>
            ) : availability.isLoading ? (
              <p className="flex items-center gap-2 text-[0.74rem] text-muted-foreground">
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                در حال دریافت ساعت‌های آزاد...
              </p>
            ) : availability.isError ? (
              <p className="text-[0.74rem] text-destructive">
                دریافت ساعت‌های آزاد ناموفق بود. دوباره تلاش کنید.
              </p>
            ) : availability.data && !availability.data.available ? (
              <p className="border-ink/8 bg-cream/60 rounded-xl border px-4 py-3 text-[0.74rem] leading-6 text-muted-foreground">
                {availability.data.reason_label ?? "برای این روز زمان آزادی وجود ندارد."}
              </p>
            ) : (
              <div
                className="grid grid-cols-3 gap-2 sm:grid-cols-4"
                role="radiogroup"
                aria-label="ساعت نوبت"
              >
                {(availability.data?.slots ?? []).map((slot) => {
                  const selected = time === slot.start_time;

                  return (
                    <label
                      key={slot.start_time}
                      className={cn(
                        "flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2.5 text-[0.8rem] font-medium transition-colors",
                        selected
                          ? "border-jade bg-jade text-cream"
                          : "border-ink/10 bg-paper/60 text-jade-deep hover:border-jade/40",
                      )}
                    >
                      <input
                        type="radio"
                        name={`${uid}-time`}
                        value={slot.start_time}
                        className="sr-only"
                        checked={selected}
                        onChange={() => {
                          setTime(slot.start_time);
                          clearError("time");
                        }}
                      />
                      <Clock aria-hidden="true" className="size-3.5 opacity-70" />
                      {toPersianDigits(slot.start_time)}
                    </label>
                  );
                })}
              </div>
            )}

            {errors.time ? (
              <p role="alert" className="site-error">
                {errors.time}
              </p>
            ) : null}
          </fieldset>

          <p className="border-ink/8 bg-cream/60 mt-4 rounded-xl border px-4 py-3 text-[0.7rem] leading-6 text-muted-foreground">
            اپراتور توسط کلینیک به نوبت شما اختصاص می‌یابد؛ نیازی به انتخاب اپراتور نیست.
          </p>
        </div>
      ) : null}

      {/* Step 3 — details */}
      {step === 2 ? (
        <div>
          <h2 className="display text-jade-deep text-[1.2rem]">اطلاعات تماس شما</h2>
          <p className="mt-1 text-[0.76rem] leading-6 text-muted-foreground">
            لطفاً نام و شماره تماس خود را وارد کنید تا نوبت به نام شما ثبت شود.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-name`} className="site-label">
                نام و نام خانوادگی <span className="text-destructive">*</span>
              </label>
              <input
                id={`${uid}-name`}
                type="text"
                autoComplete="name"
                placeholder="مثلاً سارا محمدی"
                className="site-field"
                aria-invalid={errors.name ? true : undefined}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
              />
              {errors.name ? (
                <p role="alert" className="site-error">
                  {errors.name}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor={`${uid}-phone`} className="site-label">
                شماره موبایل <span className="text-destructive">*</span>
              </label>
              <input
                id={`${uid}-phone`}
                type="tel"
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
                className="site-field text-start font-mono text-[0.85rem]"
                aria-invalid={errors.phone ? true : undefined}
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  clearError("phone");
                }}
              />
              {errors.phone ? (
                <p role="alert" className="site-error">
                  {errors.phone}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor={`${uid}-notes`} className="site-label">
              توضیحات (اختیاری)
            </label>
            <textarea
              id={`${uid}-notes`}
              rows={3}
              placeholder="مثلاً توضیح کوتاهی درباره نیاز خود بنویسید."
              className="site-field min-h-24 resize-y leading-7"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>

          <div className="mt-5">
            <label className="flex cursor-pointer items-start gap-2.5 text-[0.76rem] leading-6 text-muted-foreground">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0 accent-[var(--site-jade)]"
                checked={consent}
                onChange={(event) => {
                  setConsent(event.target.checked);
                  clearError("consent");
                }}
              />
              <span>
                با{" "}
                <Link
                  href="/privacy"
                  className="text-jade font-medium underline underline-offset-2"
                >
                  سیاست حفظ حریم خصوصی
                </Link>{" "}
                موافقم و تأیید می‌کنم نوبت من در سامانه ثبت و در صورت نیاز با من تماس گرفته شود.
              </span>
            </label>
            {errors.consent ? (
              <p role="alert" className="site-error">
                {errors.consent}
              </p>
            ) : null}
          </div>

          <div className="border-ink/8 bg-cream/60 mt-4 grid gap-3 rounded-xl border p-4 text-[0.74rem] sm:grid-cols-2">
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">خط خدمت</span>
              <span className="text-jade-deep font-semibold">{selectedLine?.title ?? "—"}</span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">خدمات</span>
              <span className="text-jade-deep font-semibold">
                {selectedServices.map((service) => service.title).join("، ")}
              </span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">تاریخ</span>
              <span className="text-jade-deep font-semibold">
                {date ? formatJalaliDate(`${date}T00:00:00`) : "—"}
              </span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">ساعت</span>
              <span className="text-jade-deep font-semibold">
                {time ? toPersianDigits(time) : "—"}
              </span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">مدت زمان</span>
              <span className="text-jade-deep font-semibold">{formatDuration(totalDuration)}</span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">مبلغ قابل پرداخت</span>
              <span className="text-jade-deep flex items-center gap-1 font-semibold tabular">
                <Wallet aria-hidden="true" className="size-3.5" />
                {formatToman(total)}
              </span>
            </span>
          </div>

          {/* Honeypot */}
          <div className="hp-field" aria-hidden="true">
            <label htmlFor={`${uid}-website`}>وب‌سایت</label>
            <input
              id={`${uid}-website`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>
        </div>
      ) : null}

      {serverError ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-[0.76rem] leading-6 text-destructive"
        >
          {serverError}
        </p>
      ) : null}

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={submitting}
            className={buttonClass("ghost", "sm")}
          >
            <ArrowRight aria-hidden="true" className="size-4" />
            مرحله قبل
          </button>
        ) : (
          <span />
        )}

        {step < 2 ? (
          <button type="button" onClick={goNext} className={buttonClass("jade", "md")}>
            مرحله بعد
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <button type="submit" disabled={submitting} className={buttonClass("jade", "md")}>
            {submitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                در حال ثبت...
              </>
            ) : (
              <>
                <CalendarCheck aria-hidden="true" className="size-4" />
                ثبت نوبت
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
