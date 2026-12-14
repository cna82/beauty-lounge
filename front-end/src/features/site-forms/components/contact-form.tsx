"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCheck, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { contactSubjects } from "@/config/content";
import { siteConfig } from "@/config/site";
import { contactSchema, normalizePhone, type ContactValues } from "../schema";
import { FormApiError, postForm } from "../api";
import { buttonClass } from "@/components/site/primitives";

type SuccessResponse = { message?: string };

export function ContactForm() {
  const uid = useId();
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      phone: "",
      subject: "",
      message: "",
      consent: false,
      website: "",
    },
  });

  const onSubmit = async (values: ContactValues) => {
    setServerError(null);

    try {
      const result = await postForm<SuccessResponse>("/api/v1/public/contact-messages", {
        ...values,
        phone: normalizePhone(values.phone),
      });

      toast.success(result.message ?? "پیام شما ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.");
      reset();
      setSent(true);
    } catch (error) {
      const message =
        error instanceof FormApiError ? error.message : "ارسال انجام نشد. لطفاً دوباره تلاش کنید.";

      setServerError(message);
      toast.error(message);

      if (error instanceof FormApiError) {
        for (const key of Object.keys(error.fieldErrors) as (keyof ContactValues)[]) {
          if (key in values) {
            setError(key, { type: "server", message: error.fieldErrors[key] });
          }
        }
      }
    }
  };

  if (sent) {
    return (
      <div className="card-soft flex flex-col items-center gap-4 rounded-[1.6rem] p-8 text-center">
        <span className="bg-sage-soft text-jade-deep flex size-14 items-center justify-center rounded-full">
          <CheckCheck aria-hidden="true" className="size-6" />
        </span>
        <h2 className="display text-jade-deep text-[1.3rem]">پیام شما ثبت شد</h2>
        <p className="max-w-sm text-[0.82rem] leading-7 text-muted-foreground">
          همکاران ما در ساعات کاری پیام شما را بررسی می‌کنند. برای موضوع‌های فوری، تماس تلفنی
          سریع‌تر است.
        </p>
        <div className="mt-1 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setSent(false)}
            className={buttonClass("outline", "sm")}
          >
            ارسال پیام دیگر
          </button>
          <a href={`tel:${siteConfig.contact.phone}`} className={buttonClass("jade", "sm")}>
            تماس با کلینیک
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="card-soft rounded-[1.6rem] p-6 md:p-8"
      aria-describedby={`${uid}-hint`}
    >
      <div className="mb-6 flex flex-col gap-1">
        <h2 className="display text-jade-deep text-[1.25rem]">برای ما بنویسید</h2>
        <p id={`${uid}-hint`} className="text-[0.76rem] leading-6 text-muted-foreground">
          در ساعات کاری پاسخ می‌دهیم؛ اطلاعات شما فقط برای همین گفت‌وگو استفاده می‌شود.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            {...register("name")}
          />
          {errors.name ? (
            <p id={`${uid}-name-error`} role="alert" className="site-error">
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
            aria-describedby={errors.phone ? `${uid}-phone-error` : undefined}
            {...register("phone")}
          />
          {errors.phone ? (
            <p id={`${uid}-phone-error`} role="alert" className="site-error">
              {errors.phone.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor={`${uid}-subject`} className="site-label">
          موضوع پیام <span className="text-destructive">*</span>
        </label>
        <select
          id={`${uid}-subject`}
          className="site-field"
          aria-invalid={errors.subject ? true : undefined}
          aria-describedby={errors.subject ? `${uid}-subject-error` : undefined}
          {...register("subject")}
        >
          <option value="">یک موضوع را انتخاب کنید</option>
          {contactSubjects.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
        {errors.subject ? (
          <p id={`${uid}-subject-error`} role="alert" className="site-error">
            {errors.subject.message}
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        <label htmlFor={`${uid}-message`} className="site-label">
          متن پیام <span className="text-destructive">*</span>
        </label>
        <textarea
          id={`${uid}-message`}
          rows={5}
          placeholder="سؤال، درخواست یا توضیح خود را بنویسید…"
          className="site-field min-h-32 resize-y leading-7"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? `${uid}-message-error` : undefined}
          {...register("message")}
        />
        {errors.message ? (
          <p id={`${uid}-message-error`} role="alert" className="site-error">
            {errors.message.message}
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        <label className="flex cursor-pointer items-start gap-2.5 text-[0.76rem] leading-6 text-muted-foreground">
          <input
            type="checkbox"
            className="mt-1 size-4 shrink-0 accent-[var(--site-jade)]"
            aria-invalid={errors.consent ? true : undefined}
            {...register("consent")}
          />
          <span>
            با{" "}
            <Link href="/privacy" className="text-jade font-medium underline underline-offset-2">
              سیاست حریم خصوصی
            </Link>{" "}
            موافقم و اجازه می‌دهم برای پاسخ به این پیام با من تماس گرفته شود.
          </span>
        </label>
        {errors.consent ? (
          <p role="alert" className="site-error">
            {errors.consent.message}
          </p>
        ) : null}
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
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

      {serverError ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-[0.76rem] leading-6 text-destructive"
        >
          {serverError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className={buttonClass("jade", "lg", "mt-6 w-full")}
      >
        {isSubmitting ? (
          <>
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            در حال ارسال…
          </>
        ) : (
          <>
            <Send aria-hidden="true" className="size-4" />
            ارسال پیام
          </>
        )}
      </button>

      <p className="mt-3 text-center text-[0.68rem] leading-5 text-muted-foreground/85">
        برای موضوع‌های فوری، با شمارهٔ کلینیک تماس بگیرید.
      </p>
    </form>
  );
}
