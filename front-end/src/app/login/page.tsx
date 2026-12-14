"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertCircle, ArrowRight, KeyRound, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertIcon } from "@/components/ui/alert";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/brand/brand-logo";
import { siteConfig } from "@/config/site";
import { getApiErrorMessage, getApiErrorStatus, getRetryAfterSeconds } from "@/lib/api-client";
import { useRequestOtp, useVerifyOtp } from "@/features/auth/hooks";
import { homePathForRoles } from "@/features/auth/roles";
import { otpSchema, phoneSchema, type OtpValues, type PhoneValues } from "@/features/auth/schema";
import { AuthIllustration } from "@/features/auth/components/auth-illustration";

const RESEND_SECONDS = 60;

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [lockIn, setLockIn] = useState(0);

  const requestOtp = useRequestOtp();
  const verifyOtp = useVerifyOtp();

  const phoneForm = useForm<PhoneValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const otpForm = useForm<OtpValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: "" },
  });

  // Resend cooldown.
  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);

    return () => clearTimeout(timer);
  }, [resendIn]);

  // 429 lockout countdown.
  useEffect(() => {
    if (lockIn <= 0) return;
    const timer = setTimeout(() => setLockIn((value) => value - 1), 1000);

    return () => clearTimeout(timer);
  }, [lockIn]);

  function handleRequestError(error: unknown) {
    if (getApiErrorStatus(error) === 429) {
      setLockIn(getRetryAfterSeconds(error));
    }
    setServerError(getApiErrorMessage(error));
  }

  function onPhoneSubmit(values: PhoneValues) {
    setServerError(null);
    requestOtp.mutate(values.phone, {
      onSuccess: () => {
        setPhone(values.phone);
        setResendIn(RESEND_SECONDS);
        toast.success("کد تأیید ارسال شد.");
      },
      onError: handleRequestError,
    });
  }

  function onOtpSubmit(values: OtpValues) {
    if (!phone) return;
    setServerError(null);
    verifyOtp.mutate(
      { phone, code: values.code },
      {
        onSuccess: (user) => router.replace(homePathForRoles(user.roles)),
        onError: (error) => setServerError(getApiErrorMessage(error)),
      },
    );
  }

  function resend() {
    if (!phone || resendIn > 0) return;
    setServerError(null);
    requestOtp.mutate(phone, {
      onSuccess: () => {
        setResendIn(RESEND_SECONDS);
        toast.success("کد تأیید دوباره ارسال شد.");
      },
      onError: handleRequestError,
    });
  }

  const locked = lockIn > 0;

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background p-4 sm:p-6">
      {/* Ambient brand backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-drift absolute -start-32 -top-40 size-[34rem] rounded-full bg-primary/15 blur-3xl" />
        <div className="animate-drift absolute -end-40 bottom-[-12rem] size-[30rem] rounded-full bg-gold/15 blur-3xl [animation-delay:-6s]" />
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)] opacity-[0.35]" />
      </div>

      <div className="absolute end-4 top-4 z-10">
        <ThemeToggle />
      </div>

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl glass-strong shadow-floating ring-1 ring-foreground/[0.07] lg:grid-cols-2 dark:ring-foreground/10">
        {/* Illustration panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-gradient p-9 text-primary-foreground lg:flex">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-white/70">
            <AuthIllustration className="absolute -end-10 bottom-[-4rem] h-[34rem] w-auto opacity-70" />
          </div>

          <div className="relative flex items-center gap-2.5">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-gold-gradient">
              <BrandMark className="size-6" />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-base font-semibold tracking-tight">
                {siteConfig.name}
              </span>
              <span className="text-[0.6875rem] text-primary-foreground/70">پنل مدیریت کلینیک</span>
            </span>
          </div>

          <div className="relative space-y-5">
            <h2 className="font-heading text-2xl leading-snug font-bold tracking-tight">
              زیبایی، دقیق و حرفه‌ای مدیریت می‌شود
            </h2>
            <p className="max-w-sm text-caption leading-7 text-primary-foreground/80">
              نوبت‌دهی، پروندهٔ مشتریان، پرسنل و گزارش‌های درآمد — همه در یک پنل سریع، امن و یکدست.
            </p>
            <ul className="space-y-3">
              {[
                { icon: Sparkles, text: "سه لاین خدمات: لیزر، دکتر و لاغری" },
                { icon: ShieldCheck, text: "دسترسی نقش‌محور و امن" },
                { icon: KeyRound, text: "ورود سریع با کد یک‌بارمصرف" },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-3 text-caption">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-white/15">
                    <item.icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-primary-foreground/90">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-[0.6875rem] text-primary-foreground/60">
            © {siteConfig.name}
          </p>
        </div>

        {/* Form panel */}
        <div className="flex flex-col justify-center p-6 sm:p-9">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-gold-gradient shadow-brand">
              <BrandMark className="size-6" />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-base font-semibold tracking-tight">
                {siteConfig.name}
              </span>
              <span className="text-[0.6875rem] text-muted-foreground">پنل مدیریت کلینیک</span>
            </span>
          </div>

          <div className="mb-6">
            <h1 className="text-title">{phone ? "تأیید شمارهٔ موبایل" : "ورود به حساب"}</h1>
            <p className="mt-1.5 text-caption text-muted-foreground">
              {phone
                ? "کد شش‌رقمی ارسال‌شده را وارد کنید."
                : "برای ورود، شماره موبایل خود را وارد کنید."}
            </p>
          </div>

          {serverError ? (
            <Alert variant="destructive" className="mb-4">
              <AlertIcon>
                <AlertCircle />
              </AlertIcon>
              <AlertDescription className="text-destructive">{serverError}</AlertDescription>
            </Alert>
          ) : null}

          {locked ? (
            <Alert variant="warning" className="mb-4">
              <AlertIcon>
                <AlertCircle />
              </AlertIcon>
              <AlertDescription>
                تلاش‌های بیش‌ازحد. لطفاً {lockIn} ثانیهٔ دیگر دوباره تلاش کنید.
              </AlertDescription>
            </Alert>
          ) : null}

          {!phone ? (
            <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-caption text-muted-foreground">
                  شماره موبایل
                </Label>
                <div className="relative">
                  <Smartphone
                    className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="phone"
                    inputMode="numeric"
                    dir="ltr"
                    autoComplete="tel"
                    autoFocus
                    placeholder="0912 345 6789"
                    className="ps-9 text-start tracking-wide"
                    aria-invalid={Boolean(phoneForm.formState.errors.phone)}
                    {...phoneForm.register("phone")}
                  />
                </div>
                {phoneForm.formState.errors.phone ? (
                  <p className="text-[0.75rem] font-medium text-destructive" role="alert">
                    {phoneForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="brand"
                size="lg"
                className="w-full"
                loading={requestOtp.isPending}
                disabled={locked}
              >
                {locked ? `تلاش دوباره تا ${lockIn} ثانیه` : "ارسال کد تأیید"}
              </Button>
            </form>
          ) : (
            <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="code" className="text-caption text-muted-foreground">
                  کد تأیید
                </Label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={6}
                    placeholder="——————"
                    dir="ltr"
                    className="h-12 ps-9 text-center font-mono text-lg tracking-[0.5em]"
                    aria-invalid={Boolean(otpForm.formState.errors.code)}
                    {...otpForm.register("code")}
                  />
                </div>
                <p className="text-[0.75rem] text-muted-foreground">
                  کد به شمارهٔ{" "}
                  <bdi dir="ltr" className="font-medium text-foreground">
                    {phone}
                  </bdi>{" "}
                  ارسال شد.
                </p>
                {otpForm.formState.errors.code ? (
                  <p className="text-[0.75rem] font-medium text-destructive" role="alert">
                    {otpForm.formState.errors.code.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="brand"
                size="lg"
                className="w-full"
                loading={verifyOtp.isPending}
              >
                {verifyOtp.isPending ? "در حال بررسی…" : "ورود"}
              </Button>

              <div className="flex items-center justify-between text-caption">
                <button
                  type="button"
                  className="rounded-md px-1 py-0.5 font-medium text-primary transition-colors outline-none hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-50"
                  disabled={requestOtp.isPending || resendIn > 0 || locked}
                  onClick={resend}
                >
                  {resendIn > 0 ? `ارسال دوباره تا ${resendIn} ثانیه` : "ارسال دوبارهٔ کد"}
                </button>
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-md px-1 py-0.5 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
                  onClick={() => {
                    setPhone(null);
                    setServerError(null);
                    otpForm.reset();
                  }}
                >
                  تغییر شماره
                  <ArrowRight className="size-3.5 rotate-180" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-caption text-muted-foreground">
            <Link
              href="/"
              className="rounded-sm font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              بازگشت به وب‌سایت
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
