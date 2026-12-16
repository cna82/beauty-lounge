import { z } from "zod";

export const visitSchema = z.object({
  customer_id: z.number().int().min(1, "انتخاب مشتری الزامی است."),
  service_id: z.number().int().min(1, "انتخاب خدمت الزامی است."),
  expert_id: z.number().int().optional(),
  price: z.number().int().min(0, "قیمت نمی‌تواند منفی باشد.").optional(),
  material_cost: z.number().int().min(0, "هزینهٔ مصرفی نمی‌تواند منفی باشد.").optional(),
  date: z.string().min(1, "تاریخ انجام الزامی است."),
  time: z.string().min(1, "ساعت انجام الزامی است."),
  notes: z.string().optional(),
});

export type VisitFormValues = z.infer<typeof visitSchema>;
