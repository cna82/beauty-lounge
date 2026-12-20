import { z } from "zod";
import { normalizeDigits } from "@/lib/digits";

/** Iranian landline/mobile pattern shared with the Laravel validation rules. */
export const IRAN_PHONE_PATTERN = /^(09\d{9}|0[1-8]\d{8,9})$/;

/** Convert Persian/Arabic digits and strip spaces/dashes from a phone number. */
export function normalizePhone(input: string): string {
  return normalizeDigits(input).replace(/[\s\-()]/g, "");
}

const phoneField = z
  .string()
  .trim()
  .min(1, "شمارهٔ تماس را وارد کنید.")
  .max(24, "شمارهٔ تماس طولانی است.")
  .refine((value) => IRAN_PHONE_PATTERN.test(normalizePhone(value)), {
    message: "شمارهٔ تماس معتبر نیست؛ نمونه: ۰۹۱۲۱۲۳۴۵۶۷",
  });

const nameField = z
  .string()
  .trim()
  .min(2, "نام و نام خانوادگی را کامل وارد کنید.")
  .max(80, "نام وارد‌شده بیش از حد طولانی است.");

const consentField = z.boolean().refine((value) => value === true, {
  message: "برای ارسال، تأیید حریم خصوصی لازم است.",
});

/** Hidden honey-pot field; bots fill it, humans never see it. */
const honeypotField = z.string().max(200).optional();

export const contactSchema = z.object({
  name: nameField,
  phone: phoneField,
  subject: z.string().trim().min(1, "موضوع پیام را انتخاب کنید."),
  message: z
    .string()
    .trim()
    .min(10, "پیام را کمی کامل‌تر بنویسید (حداقل ۱۰ حرف).")
    .max(1200, "پیام بیش از حد طولانی است (حداکثر ۱۲۰۰ حرف)."),
  consent: consentField,
  website: honeypotField,
});

export type ContactValues = z.infer<typeof contactSchema>;

export const bookingSchema = z.object({
  service_ids: z.array(z.number().int()).min(1, "حداقل یک خدمت را انتخاب کنید."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ را از تقویم انتخاب کنید.")
    .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()), {
      message: "تاریخ انتخاب‌شده معتبر نیست.",
    }),
  time: z
    .string()
    .min(1, "ساعت را انتخاب کنید.")
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "ساعت را انتخاب کنید."),
  name: nameField,
  phone: phoneField,
  notes: z.string().trim().max(600, "توضیحات حداکثر ۶۰۰ حرف است.").optional(),
  consent: consentField,
  website: honeypotField,
});

export type BookingValues = z.infer<typeof bookingSchema>;

export type BookingStep = 0 | 1 | 2;
