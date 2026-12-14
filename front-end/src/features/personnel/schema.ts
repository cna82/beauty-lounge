import { z } from "zod";
import { isValidIranianNationalId } from "@/lib/validation";
import type { UploadedFile } from "@/lib/uploads";

export const PERSONNEL_TYPE_VALUES = [
  "secretary",
  "operator",
  "doctor",
  "facial",
  "slimming",
] as const;

const phoneSchema = z.object({
  phone: z.string().regex(/^(09\d{9}|0[1-8]\d{8,9})$/, "شماره تلفن معتبر نیست."),
  label: z.string().optional(),
  is_primary: z.boolean().optional(),
});

const digitString = z.string().regex(/^\d*$/, "فقط عدد مجاز است.");

const fileSchema = z.custom<UploadedFile | null>(
  (value) => value === null || typeof value === "object",
);

export const personnelSchema = z
  .object({
    type: z.enum(PERSONNEL_TYPE_VALUES, { error: "نوع پرسنل را انتخاب کنید." }),
    first_name: z.string().min(1, "نام الزامی است."),
    last_name: z.string().min(1, "نام خانوادگی الزامی است."),
    national_id: z
      .string()
      .regex(/^\d{10}$/, "کد ملی باید ۱۰ رقم و فقط عدد باشد.")
      .refine(isValidIranianNationalId, "کد ملی وارد‌شده معتبر نیست."),
    address: z.string().optional(),
    birth_date: z.string().optional(),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
    safte_file: fileSchema,

    happy_customers: digitString,
    unhappy_customers: digitString,
    referral_count: digitString,

    base_salary: digitString,
    overtime_hours: digitString,
    overtime_rate: digitString,
    full_shifts: digitString,
    commission: digitString,
    bonus: digitString,
    deduction: digitString,

    phones: z.array(phoneSchema).min(1, "ثبت حداقل یک شماره تلفن الزامی است."),

    guarantor: z.object({
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      national_id: z.string().optional(),
      address: z.string().optional(),
      birth_date: z.string().optional(),
      image: fileSchema,
      phones: z.array(phoneSchema),
    }),
  })
  .superRefine((values, ctx) => {
    if (values.start_date && values.end_date && values.end_date < values.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "تاریخ پایان باید بعد از تاریخ شروع باشد.",
      });
    }

    if (values.type === "operator") {
      if (!values.happy_customers) {
        ctx.addIssue({
          code: "custom",
          path: ["happy_customers"],
          message: "تعداد مشتریان راضی الزامی است.",
        });
      }
      if (!values.unhappy_customers) {
        ctx.addIssue({
          code: "custom",
          path: ["unhappy_customers"],
          message: "تعداد مشتریان ناراضی الزامی است.",
        });
      }
    }

    if (values.type === "doctor" && !values.referral_count) {
      ctx.addIssue({
        code: "custom",
        path: ["referral_count"],
        message: "تعداد مراجعین الزامی است.",
      });
    }

    if (values.type === "doctor") {
      return;
    }

    // Guarantor is required for every type except doctor.
    if (!values.guarantor.first_name) {
      ctx.addIssue({
        code: "custom",
        path: ["guarantor", "first_name"],
        message: "نام ضامن الزامی است.",
      });
    }
    if (!values.guarantor.last_name) {
      ctx.addIssue({
        code: "custom",
        path: ["guarantor", "last_name"],
        message: "نام خانوادگی ضامن الزامی است.",
      });
    }
    if (!values.guarantor.national_id) {
      ctx.addIssue({
        code: "custom",
        path: ["guarantor", "national_id"],
        message: "کد ملی ضامن الزامی است.",
      });
    } else if (
      !/^\d{10}$/.test(values.guarantor.national_id) ||
      !isValidIranianNationalId(values.guarantor.national_id)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["guarantor", "national_id"],
        message: "کد ملی ضامن معتبر نیست.",
      });
    }
    if (values.guarantor.phones.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["guarantor", "phones"],
        message: "حداقل یک شماره تلفن برای ضامن الزامی است.",
      });
    }
  });

export type PersonnelFormValues = z.infer<typeof personnelSchema>;
