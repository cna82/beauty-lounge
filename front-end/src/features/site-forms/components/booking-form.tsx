"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCheck,
  Clock,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { buttonClass } from "@/components/site/primitives";
import { ServiceIcon } from "@/components/site/service-icon";
import { bookingHorizonDays, bookingSteps, bookingTimeSlots } from "@/config/booking";
import { categoryLabel, getServiceBySlug, services } from "@/config/services";
import { siteConfig } from "@/config/site";
import { toPersianDigits } from "@/lib/digits";
import { formatJalaliDate } from "@/lib/format";
import { bookingSchema, normalizePhone, type BookingValues } from "../schema";
import { FormApiError, postForm } from "../api";

type SuccessResponse = { message?: string };

type Summary = {
  service: string;
  date: string;
  time: string;
  name: string;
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

  const minDate = useMemo(() => isoDate(new Date()), []);
  const maxDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + bookingHorizonDays);

    return isoDate(date);
  }, []);

  const {
    register,
    control,
    handleSubmit,
    trigger,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      service: "",
      date: "",
      time: "",
      name: "",
      phone: "",
      notes: "",
      consent: false,
      website: "",
    },
  });

  const serviceValue = useWatch({ control, name: "service" });
  const dateValue = useWatch({ control, name: "date" });
  const timeValue = useWatch({ control, name: "time" });

  const goNext = async () => {
    if (step === 0) {
      const ok = await trigger(["service"]);
      if (ok) setStep(1);
      return;
    }
    if (step === 1) {
      const ok = await trigger(["date", "time"]);
      if (ok) setStep(2);
    }
  };

  const onSubmit = async (values: BookingValues) => {
    setServerError(null);

    try {
      const result = await postForm<SuccessResponse>("/api/v1/public/booking-requests", {
        service: values.service,
        name: values.name,
        phone: normalizePhone(values.phone),
        preferred_date: values.date,
        preferred_time: values.time,
        notes: values.notes,
        consent: values.consent,
        website: values.website,
      });

      toast.success(result.message ?? "درخواست شما ثبت شد؛ برای تأیید زمان تماس می‌گیریم.");

      setSummary({
        service: getServiceBySlug(values.service)?.title ?? values.service,
        date: values.date,
        time: values.time,
        name: values.name,
      });
      setSent(true);
      setStep(0);
      reset();
    } catch (error) {
      const message =
        error instanceof FormApiError ? error.message : "ارسال انجام نشد. لطفاً دوباره تلاش کنید.";

      setServerError(message);
      toast.error(message);

      if (error instanceof FormApiError) {
        for (const key of Object.keys(error.fieldErrors) as (keyof BookingValues)[]) {
          if (key in values) {
            setError(key, { type: "server", message: error.fieldErrors[key] });
          }
        }
      }
    }
  };

  if (sent && summary) {
    return (
      <div className="card-soft flex flex-col gap-5 rounded-[1.6rem] p-7 md:p-9">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="bg-sage-soft text-jade-deep flex size-14 items-center justify-center rounded-full">
            <CheckCheck aria-hidden="true" className="size-6" />
          </span>
          <h2 className="display text-jade-deep text-[1.35rem]">درخواست شما ثبت شد</h2>
          <p className="max-w-md text-[0.82rem] leading-7 text-muted-foreground">
            این درخواست، نوبت قطعی نیست؛ همکاران ما برای تأیید زمان و هماهنگی نهایی با شما تماس
            می‌گیرند.
          </p>
        </div>

        <dl className="border-ink/8 bg-cream/60 grid gap-3 rounded-[1.2rem] border p-5 text-[0.8rem]">
          <div className="border-ink/8 flex items-center justify-between gap-3 border-b pb-2.5">
            <dt className="text-muted-foreground">خدمت</dt>
            <dd className="text-jade-deep font-semibold">{summary.service}</dd>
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
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">نام</dt>
            <dd className="text-jade-deep font-semibold">{summary.name}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap justify-center gap-2.5">
          <a href={`tel:${siteConfig.contact.phone}`} className={buttonClass("jade", "sm")}>
            تماس با کلینیک
          </a>
          <Link href="/" className={buttonClass("outline", "sm")}>
            بازگشت به خانه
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
        if (step < 2) {
          event.preventDefault();
          void goNext();
          return;
        }
        void handleSubmit(onSubmit)(event);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" && step < 2 && !(event.target instanceof HTMLTextAreaElement)) {
          event.preventDefault();
          void goNext();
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

      {/* Step 1 — service */}
      {step === 0 ? (
        <div>
          <h2 className="display text-jade-deep text-[1.2rem]">کدام خدمت را در نظر دارید؟</h2>
          <p className="mt-1 text-[0.76rem] leading-6 text-muted-foreground">
            اگر مطمئن نیستید، «مشاوره و تزریقات زیبایی» را انتخاب کنید تا با هم مسیر را پیدا کنیم.
          </p>

          <div
            className="mt-5 grid gap-2.5 sm:grid-cols-2"
            role="radiogroup"
            aria-label="انتخاب خدمت"
          >
            {services.map((service) => {
              const selected = serviceValue === service.slug;

              return (
                <label
                  key={service.slug}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                    selected
                      ? "border-jade bg-sage-soft/45 shadow-[0_14px_28px_-24px_rgba(23,59,49,0.55)]"
                      : "border-ink/10 bg-paper/60 hover:border-jade/35",
                  )}
                >
                  <input
                    type="radio"
                    value={service.slug}
                    className="mt-1 size-4 shrink-0 accent-[var(--site-jade)]"
                    {...register("service")}
                  />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-jade-deep flex items-center gap-1.5 text-[0.84rem] font-semibold">
                      <ServiceIcon name={service.icon} className="text-jade size-4" />
                      {service.title}
                    </span>
                    <span className="text-[0.68rem] text-muted-foreground">
                      {categoryLabel(service.category)} · {service.duration}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.service ? (
            <p role="alert" className="site-error mt-3">
              {errors.service.message}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Step 2 — date & time */}
      {step === 1 ? (
        <div>
          <h2 className="display text-jade-deep text-[1.2rem]">چه روز و ساعتی مناسب شماست؟</h2>
          <p className="mt-1 text-[0.76rem] leading-6 text-muted-foreground">
            زمان انتخابی، پیشنهادی است؛ نهایی‌شدن آن را در تماس تأیید می‌کنیم.
          </p>

          <div className="mt-5">
            <label htmlFor={`${uid}-date`} className="site-label">
              تاریخ <span className="text-destructive">*</span>
            </label>
            <div className="jalali-field">
              <Controller
                control={control}
                name="date"
                render={({ field }) => (
                  <JalaliDatePicker
                    id={`${uid}-date`}
                    value={field.value}
                    onChange={field.onChange}
                    min={minDate}
                    max={maxDate}
                    placeholder="انتخاب تاریخ از تقویم"
                    invalid={Boolean(errors.date)}
                  />
                )}
              />
            </div>
            {errors.date ? (
              <p role="alert" className="site-error">
                {errors.date.message}
              </p>
            ) : null}
          </div>

          <fieldset className="mt-5" disabled={!dateValue}>
            <legend className="site-label">
              ساعت پیشنهادی <span className="text-destructive">*</span>
            </legend>
            <div
              className="grid grid-cols-3 gap-2 sm:grid-cols-4"
              role="radiogroup"
              aria-label="ساعت پیشنهادی"
            >
              {bookingTimeSlots.map((slot) => {
                const selected = timeValue === slot;

                return (
                  <label
                    key={slot}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2.5 text-[0.8rem] font-medium transition-colors",
                      selected
                        ? "border-jade bg-jade text-cream"
                        : "border-ink/10 bg-paper/60 text-jade-deep hover:border-jade/40",
                      !dateValue && "cursor-not-allowed opacity-45",
                    )}
                  >
                    <input type="radio" value={slot} className="sr-only" {...register("time")} />
                    <Clock aria-hidden="true" className="size-3.5 opacity-70" />
                    {toPersianDigits(slot)}
                  </label>
                );
              })}
            </div>
            {!dateValue ? (
              <p className="mt-2 text-[0.68rem] text-muted-foreground">
                ابتدا تاریخ را انتخاب کنید تا ساعت‌ها فعال شوند.
              </p>
            ) : null}
            {errors.time ? (
              <p role="alert" className="site-error">
                {errors.time.message}
              </p>
            ) : null}
          </fieldset>

          <p className="border-ink/8 bg-cream/60 mt-4 rounded-xl border px-4 py-3 text-[0.7rem] leading-6 text-muted-foreground">
            زمان‌های نمایش‌داده‌شده، بازهٔ پیشنهادی هستند. اگر زمان دیگری مد نظر دارید، در توضیحات
            بنویسید.
          </p>
        </div>
      ) : null}

      {/* Step 3 — details */}
      {step === 2 ? (
        <div>
          <h2 className="display text-jade-deep text-[1.2rem]">چطور با شما تماس بگیریم؟</h2>
          <p className="mt-1 text-[0.76rem] leading-6 text-muted-foreground">
            فقط برای هماهنگی همین درخواست استفاده می‌شود.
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
                {...register("name")}
              />
              {errors.name ? (
                <p role="alert" className="site-error">
                  {errors.name.message}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor={`${uid}-phone`} className="site-label">
                شمارهٔ تماس <span className="text-destructive">*</span>
              </label>
              <input
                id={`${uid}-phone`}
                type="tel"
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder="۰۹۱۲ ۱۲۳ ۴۵۶۷"
                className="site-field text-start font-mono text-[0.85rem]"
                aria-invalid={errors.phone ? true : undefined}
                {...register("phone")}
              />
              {errors.phone ? (
                <p role="alert" className="site-error">
                  {errors.phone.message}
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
              placeholder="مثلاً زمان دیگری مد نظر دارم یا سؤال خاصی دارم…"
              className="site-field min-h-24 resize-y leading-7"
              {...register("notes")}
            />
            {errors.notes ? (
              <p role="alert" className="site-error">
                {errors.notes.message}
              </p>
            ) : null}
          </div>

          <div className="mt-5">
            <label className="flex cursor-pointer items-start gap-2.5 text-[0.76rem] leading-6 text-muted-foreground">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0 accent-[var(--site-jade)]"
                {...register("consent")}
              />
              <span>
                با{" "}
                <Link
                  href="/privacy"
                  className="text-jade font-medium underline underline-offset-2"
                >
                  سیاست حریم خصوصی
                </Link>{" "}
                موافقم و اجازه می‌دهم برای تأیید این درخواست با من تماس گرفته شود.
              </span>
            </label>
            {errors.consent ? (
              <p role="alert" className="site-error">
                {errors.consent.message}
              </p>
            ) : null}
          </div>

          <div className="border-ink/8 bg-cream/60 mt-4 grid gap-3 rounded-xl border p-4 text-[0.74rem] sm:grid-cols-3">
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">خدمت</span>
              <span className="text-jade-deep font-semibold">
                {getServiceBySlug(serviceValue)?.title ?? "—"}
              </span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">تاریخ</span>
              <span className="text-jade-deep font-semibold">
                {dateValue ? formatJalaliDate(`${dateValue}T00:00:00`) : "—"}
              </span>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">ساعت</span>
              <span className="text-jade-deep font-semibold">
                {timeValue ? toPersianDigits(timeValue) : "—"}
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
              {...register("website")}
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
            className={buttonClass("ghost", "sm")}
          >
            <ArrowRight aria-hidden="true" className="size-4" />
            مرحلهٔ قبل
          </button>
        ) : (
          <span />
        )}

        {step < 2 ? (
          <button type="button" onClick={() => void goNext()} className={buttonClass("jade", "md")}>
            مرحلهٔ بعد
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <button type="submit" disabled={isSubmitting} className={buttonClass("jade", "md")}>
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                در حال ارسال…
              </>
            ) : (
              <>
                <CalendarCheck aria-hidden="true" className="size-4" />
                ثبت درخواست
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
