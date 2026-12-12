"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/config/site";
import { useRequestOtp, useVerifyOtp } from "@/features/auth/hooks";
import { homePathForRoles } from "@/features/auth/roles";
import { otpSchema, phoneSchema, type OtpValues, type PhoneValues } from "@/features/auth/schema";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState<string | null>(null);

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

  function onPhoneSubmit(values: PhoneValues) {
    requestOtp.mutate(values.phone, {
      onSuccess: () => {
        setPhone(values.phone);
        toast.success("کد تأیید ارسال شد.");
      },
    });
  }

  function onOtpSubmit(values: OtpValues) {
    if (!phone) return;
    verifyOtp.mutate(
      { phone, code: values.code },
      {
        onSuccess: (user) => {
          router.replace(homePathForRoles(user.roles));
        },
      },
    );
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center text-xl font-bold text-primary">
            {siteConfig.name}
          </CardTitle>
          <CardDescription className="text-center">
            {phone
              ? "کد تأیید ارسال‌شده را وارد کنید."
              : "برای ورود، شماره موبایل خود را وارد کنید."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!phone ? (
            <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">شماره موبایل</Label>
                <Input
                  id="phone"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  {...phoneForm.register("phone")}
                />
                {phoneForm.formState.errors.phone ? (
                  <p className="text-xs text-destructive">
                    {phoneForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>
              <Button type="submit" className="w-full" disabled={requestOtp.isPending}>
                {requestOtp.isPending ? "در حال ارسال…" : "ارسال کد"}
              </Button>
            </form>
          ) : (
            <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">کد تأیید</Label>
                <Input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="------"
                  className="text-center tracking-widest"
                  {...otpForm.register("code")}
                />
                {otpForm.formState.errors.code ? (
                  <p className="text-xs text-destructive">
                    {otpForm.formState.errors.code.message}
                  </p>
                ) : null}
              </div>
              <Button type="submit" className="w-full" disabled={verifyOtp.isPending}>
                {verifyOtp.isPending ? "در حال بررسی…" : "ورود"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setPhone(null);
                  otpForm.reset();
                }}
              >
                تغییر شماره موبایل
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
