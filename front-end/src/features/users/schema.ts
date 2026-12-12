import { z } from "zod";

export const userSchema = z.object({
  name: z.string().min(1, "نام الزامی است."),
  phone: z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست."),
  email: z
    .string()
    .max(255)
    .refine(
      (value) => value === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value),
      "ایمیل معتبر نیست.",
    )
    .optional(),
  role: z.enum(["admin", "expert", "customer"]),
});

export type UserFormValues = z.infer<typeof userSchema>;
