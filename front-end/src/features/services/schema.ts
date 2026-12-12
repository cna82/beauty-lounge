import { z } from "zod";

export const serviceLineSchema = z.object({
  name: z.string().min(1, "نام لاین الزامی است."),
  description: z.string().optional(),
  sort_order: z.number().int().min(0),
  is_active: z.boolean(),
});

export type ServiceLineFormValues = z.infer<typeof serviceLineSchema>;

export const serviceSchema = z.object({
  service_line_id: z.number().int().min(1, "انتخاب لاین الزامی است."),
  name: z.string().min(1, "نام سرویس الزامی است."),
  description: z.string().optional(),
  duration_minutes: z.number().int().min(5, "مدت سرویس باید حداقل ۵ دقیقه باشد.").max(1440),
  price: z.number().int().min(0, "قیمت نمی‌تواند منفی باشد."),
  sort_order: z.number().int().min(0),
  is_active: z.boolean(),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
