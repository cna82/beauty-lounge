import { z } from "zod";

export const customerSchema = z.object({
  file_number: z
    .string()
    .min(1, "شمارهٔ پرونده الزامی است.")
    .regex(/^\d+$/, "شمارهٔ پرونده باید عدد باشد."),
  first_name: z.string().min(1, "نام الزامی است."),
  last_name: z.string().min(1, "نام خانوادگی الزامی است."),
  national_id: z
    .string()
    .regex(/^(\d{10})?$/, "کد ملی باید ۱۰ رقم و فقط عدد باشد.")
    .optional(),
  father_name: z.string().optional(),
  address: z.string().optional(),
  birth_date: z.string().optional(),
  service_line_ids: z.array(z.number().int()).min(1, "حداقل یک لاین را انتخاب کنید."),
  referrer: z.string().optional(),
  notes: z.string().optional(),
  phones: z.array(
    z.object({
      phone: z.string().regex(/^(09\d{9}|0[1-8]\d{8,9})$/, "شماره تلفن معتبر نیست."),
      label: z.string().optional(),
      is_primary: z.boolean().optional(),
    }),
  ),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;
