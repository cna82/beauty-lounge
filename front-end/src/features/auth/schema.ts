import { z } from "zod";

export const phoneSchema = z.object({
  phone: z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست."),
});

export type PhoneValues = z.infer<typeof phoneSchema>;

export const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "کد تأیید باید ۶ رقم باشد."),
});

export type OtpValues = z.infer<typeof otpSchema>;
