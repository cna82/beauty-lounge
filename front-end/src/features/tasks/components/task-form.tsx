"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Clock, Send, StickyNote, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/native-select";
import { Textarea } from "@/components/ui/textarea";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { TimeField } from "@/components/time-field";
import { FormActions, FormField, FormSection } from "@/components/form/form-layout";
import { cn } from "@/lib/utils";
import { todayIsoDate } from "@/lib/format";
import { useAssignTask, useTaskMeta, useUpdateTask } from "../hooks";
import {
  assignTaskSchema,
  editTaskSchema,
  type AssignTaskValues,
  type EditTaskValues,
} from "../schema";
import type { Task } from "../types";

function RecurrenceAndPriority({
  recurrenceProps,
  priorityProps,
}: {
  recurrenceProps: UseFormRegisterReturn;
  priorityProps: UseFormRegisterReturn;
}) {
  const { data: meta } = useTaskMeta();

  return (
    <>
      <FormField label="تکرار">
        <NativeSelect aria-label="تکرار وظیفه" {...recurrenceProps}>
          {(meta?.recurrences ?? [{ value: "none", label: "بدون تکرار" }]).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </FormField>
      <FormField label="اولویت">
        <NativeSelect aria-label="اولویت وظیفه" {...priorityProps}>
          {(meta?.priorities ?? [{ value: "normal", label: "عادی" }]).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </FormField>
    </>
  );
}

/** Manager sends one task to one or more experts. */
export function AssignTaskForm() {
  const router = useRouter();
  const { data: meta } = useTaskMeta();
  const assign = useAssignTask();

  const form = useForm<AssignTaskValues>({
    resolver: zodResolver(assignTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      due_date: todayIsoDate(),
      due_time: "09:00",
      recurrence: "none",
      priority: "normal",
      notes: "",
      assignee_ids: [],
    },
  });

  const errors = form.formState.errors;
  const watchedAssignees = useWatch({ control: form.control, name: "assignee_ids" });
  const watchedRecurrence = useWatch({ control: form.control, name: "recurrence" });

  function onSubmit(values: AssignTaskValues) {
    assign.mutate(
      {
        title: values.title,
        description: values.description || null,
        assignee_ids: values.assignee_ids,
        due_date: values.due_date,
        due_time: values.due_time || null,
        recurrence: values.recurrence,
        priority: values.priority,
        notes: values.notes || null,
      },
      { onSuccess: () => router.push("/admin/tasks") },
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormSection
        title="وظیفه"
        description="عنوان و شرح وظیفه‌ای که برای کارشناسان تعریف می‌کنید."
        icon={Send}
      >
        <FormField label="عنوان" htmlFor="t-title" required error={errors.title?.message} full>
          <Input
            id="t-title"
            placeholder="مثلاً تماس پیگیری با مشتریان فیشیال"
            {...form.register("title")}
          />
        </FormField>
        <FormField label="شرح" htmlFor="t-desc" full>
          <Textarea id="t-desc" rows={3} {...form.register("description")} />
        </FormField>
        <FormField label="یادداشت داخلی" htmlFor="t-notes" full>
          <Textarea id="t-notes" rows={2} {...form.register("notes")} />
        </FormField>
      </FormSection>

      <FormSection
        title="تحویل به کارشناسان"
        description="یک وظیفه برای هر کارشناس انتخاب‌شده ساخته می‌شود."
        icon={Users}
        contentClassName="sm:grid-cols-1"
      >
        <Controller
          control={form.control}
          name="assignee_ids"
          render={({ field }) => (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {(meta?.assignees ?? []).map((assignee) => {
                  const checked = field.value.includes(assignee.id);

                  return (
                    <label
                      key={assignee.id}
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-caption transition-colors",
                        checked
                          ? "border-primary/40 bg-primary/12 font-medium text-primary"
                          : "border-border text-muted-foreground hover:bg-surface-2/60",
                      )}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(state) =>
                          field.onChange(
                            state
                              ? [...field.value, assignee.id]
                              : field.value.filter((id) => id !== assignee.id),
                          )
                        }
                      />
                      {assignee.name ?? assignee.phone}
                    </label>
                  );
                })}
              </div>
              {(meta?.assignees ?? []).length === 0 ? (
                <p className="rounded-lg border border-dashed border-border bg-surface-2/40 px-3 py-4 text-center text-caption text-muted-foreground">
                  کارشناسی با نقش «کارشناس» ثبت نشده است.
                </p>
              ) : null}
              {errors.assignee_ids ? (
                <p className="text-[0.75rem] font-medium text-destructive" role="alert">
                  {errors.assignee_ids.message}
                </p>
              ) : (
                <p className="text-[0.75rem] text-muted-foreground">
                  {(watchedAssignees ?? []).length} کارشناس انتخاب شده است.
                </p>
              )}
            </div>
          )}
        />
      </FormSection>

      <FormSection title="زمان‌بندی" description="سررسید و تکرار وظیفه" icon={CalendarDays}>
        <FormField label="تاریخ سررسید" required error={errors.due_date?.message}>
          <Controller
            control={form.control}
            name="due_date"
            render={({ field }) => (
              <JalaliDatePicker
                value={field.value}
                disabled={assign.isPending}
                onChange={field.onChange}
              />
            )}
          />
        </FormField>
        <FormField label="ساعت">
          <Controller
            control={form.control}
            name="due_time"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <TimeField value={field.value ?? "09:00"} onChange={field.onChange} />
              </div>
            )}
          />
        </FormField>
        <RecurrenceAndPriority
          recurrenceProps={form.register("recurrence")}
          priorityProps={form.register("priority")}
        />
        {watchedRecurrence !== "none" ? (
          <p className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-surface-2/40 px-3 py-2.5 text-caption text-muted-foreground sm:col-span-2">
            <StickyNote className="size-3.5" aria-hidden="true" />
            وظیفهٔ تکرارشونده: سیستم هر روز/هفته/ماه یک نمونهٔ جدید برای کارشناس می‌سازد.
          </p>
        ) : null}
      </FormSection>

      <FormActions
        onCancel={() => router.push("/admin/tasks")}
        submitting={assign.isPending}
        submitLabel="ارسال به کارشناس"
        extra={
          <span className="flex items-center gap-1.5">
            <Send className="size-3.5" aria-hidden="true" />
            ارسال وظیفه به کارشناسان انتخاب‌شده
          </span>
        }
      />
    </form>
  );
}

/** Manager edits a single task (including its status and assignee). */
export function EditTaskForm({ task }: { task: Task }) {
  const router = useRouter();
  const { data: meta } = useTaskMeta();
  const update = useUpdateTask();

  const form = useForm<EditTaskValues>({
    resolver: zodResolver(editTaskSchema),
    defaultValues: {
      title: task.title,
      description: task.description ?? "",
      due_date: task.due_date,
      due_time: task.due_time ?? "",
      recurrence: task.recurrence,
      priority: task.priority,
      notes: task.notes ?? "",
      assignee_id: task.assignee_id,
      status: task.status,
    },
  });

  const errors = form.formState.errors;

  function onSubmit(values: EditTaskValues) {
    update.mutate(
      {
        id: task.id,
        payload: {
          title: values.title,
          description: values.description || null,
          assignee_id: values.assignee_id,
          due_date: values.due_date,
          due_time: values.due_time || null,
          recurrence: values.recurrence,
          priority: values.priority,
          status: values.status,
          notes: values.notes || null,
        },
      },
      { onSuccess: () => router.push("/admin/tasks") },
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormSection title="وظیفه" description="عنوان، شرح و وضعیت" icon={Send}>
        <FormField label="عنوان" htmlFor="t-title" required error={errors.title?.message} full>
          <Input id="t-title" {...form.register("title")} />
        </FormField>
        <FormField label="شرح" htmlFor="t-desc" full>
          <Textarea id="t-desc" rows={3} {...form.register("description")} />
        </FormField>
        <FormField label="یادداشت داخلی" htmlFor="t-notes" full>
          <Textarea id="t-notes" rows={2} {...form.register("notes")} />
        </FormField>
      </FormSection>

      <FormSection title="کارشناس و وضعیت" icon={Users}>
        <FormField label="کارشناس" required error={errors.assignee_id?.message}>
          <NativeSelect
            aria-label="کارشناس"
            {...form.register("assignee_id", { valueAsNumber: true })}
          >
            <option value={0}>— انتخاب کارشناس —</option>
            {(meta?.assignees ?? []).map((assignee) => (
              <option key={assignee.id} value={assignee.id}>
                {assignee.name ?? assignee.phone}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField label="وضعیت">
          <NativeSelect aria-label="وضعیت" {...form.register("status")}>
            {(meta?.statuses ?? []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </FormSection>

      <FormSection title="زمان‌بندی" description="سررسید و تکرار وظیفه" icon={CalendarDays}>
        <FormField label="تاریخ سررسید" required error={errors.due_date?.message}>
          <Controller
            control={form.control}
            name="due_date"
            render={({ field }) => (
              <JalaliDatePicker
                value={field.value}
                disabled={update.isPending}
                onChange={field.onChange}
              />
            )}
          />
        </FormField>
        <FormField label="ساعت">
          <Controller
            control={form.control}
            name="due_time"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <TimeField value={field.value ?? ""} onChange={field.onChange} />
              </div>
            )}
          />
        </FormField>
        <RecurrenceAndPriority
          recurrenceProps={form.register("recurrence")}
          priorityProps={form.register("priority")}
        />
      </FormSection>

      <FormActions
        onCancel={() => router.push("/admin/tasks")}
        submitting={update.isPending}
        extra={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/tasks")}
          >
            بازگشت به فهرست
          </Button>
        }
      />
    </form>
  );
}
