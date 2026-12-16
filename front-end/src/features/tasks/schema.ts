import { z } from "zod";

const common = {
  title: z.string().min(1, "عنوان وظیفه الزامی است."),
  description: z.string().optional(),
  due_date: z.string().min(1, "تاریخ سررسید الزامی است."),
  due_time: z.string().optional(),
  recurrence: z.enum(["none", "daily", "weekly", "monthly"]),
  priority: z.enum(["low", "normal", "high"]),
  notes: z.string().optional(),
};

/** Manager assigns one task to one expert (edit screen). */
export const editTaskSchema = z.object({
  ...common,
  assignee_id: z.number().int().min(1, "انتخاب کارشناس الزامی است."),
  status: z.enum(["pending", "in_progress", "done", "cancelled"]),
});

/** Manager sends the same task to several experts at once (create screen). */
export const assignTaskSchema = z.object({
  ...common,
  assignee_ids: z.array(z.number().int()).min(1, "حداقل یک کارشناس را انتخاب کنید."),
});

export type EditTaskValues = z.infer<typeof editTaskSchema>;
export type AssignTaskValues = z.infer<typeof assignTaskSchema>;
