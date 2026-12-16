"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Layers, Phone, Plus, StickyNote, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { FormActions, FormField, FormSection } from "@/components/form/form-layout";
import { cn } from "@/lib/utils";
import { useServiceLines } from "@/features/services/hooks";
import { useCreateCustomer, useNextFileNumber, useUpdateCustomer } from "../hooks";
import { customerSchema, type CustomerFormValues } from "../schema";
import type { Customer } from "../types";

export function CustomerForm({ customer }: { customer?: Customer | null }) {
  const router = useRouter();
  const isEdit = Boolean(customer);
  const { data: lines } = useServiceLines();
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const { data: suggestedFileNumber } = useNextFileNumber(!isEdit);

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      file_number: customer ? String(customer.file_number) : "",
      first_name: customer?.first_name ?? "",
      last_name: customer?.last_name ?? "",
      national_id: customer?.national_id ?? "",
      father_name: customer?.father_name ?? "",
      address: customer?.address ?? "",
      birth_date: customer?.birth_date ?? "",
      service_line_ids: customer?.service_line_ids ?? [],
      referrer: customer?.referrer ?? "",
      notes: customer?.notes ?? "",
      phones:
        customer?.phones.map((phone) => ({
          phone: phone.phone,
          label: phone.label ?? "",
          is_primary: phone.is_primary ?? false,
        })) ?? [],
    },
  });

  // Offer the next free number once; the manager can still type another one.
  useEffect(() => {
    if (isEdit || suggestedFileNumber === undefined) return;
    if (form.getValues("file_number")) return;
    form.setValue("file_number", String(suggestedFileNumber));
  }, [form, isEdit, suggestedFileNumber]);

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "phones" });
  const watchedPhones = useWatch({ control: form.control, name: "phones" });
  const watchedLineIds = useWatch({ control: form.control, name: "service_line_ids" });
  const submitting = create.isPending || update.isPending;
  const errors = form.formState.errors;

  function onSubmit(values: CustomerFormValues) {
    const payload = {
      file_number: Number(values.file_number),
      first_name: values.first_name,
      last_name: values.last_name,
      national_id: values.national_id ? values.national_id : null,
      father_name: values.father_name ? values.father_name : null,
      address: values.address ? values.address : null,
      birth_date: values.birth_date ? values.birth_date : null,
      service_line_ids: values.service_line_ids,
      referrer: values.referrer ? values.referrer : null,
      notes: values.notes ? values.notes : null,
      phones: values.phones.map((phone) => ({
        phone: phone.phone,
        label: phone.label ? phone.label : null,
        is_primary: Boolean(phone.is_primary),
      })),
    };

    const goBack = () => router.push("/admin/customers");
    if (isEdit && customer) {
      update.mutate({ id: customer.id, payload }, { onSuccess: goBack });
    } else {
      create.mutate(payload, { onSuccess: goBack });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormSection
        title="مشخصات پرونده"
        description="شمارهٔ پرونده یکتاست؛ می‌توانید آن را ویرایش کنید."
        icon={UserRound}
      >
        <FormField
          label="شمارهٔ پرونده"
          htmlFor="c-file"
          required
          error={errors.file_number?.message}
          hint="پیشنهاد سیستم؛ در صورت نیاز تغییرش دهید."
        >
          <Input
            id="c-file"
            inputMode="numeric"
            placeholder="مثلاً 1001"
            {...form.register("file_number")}
          />
        </FormField>
        <FormField label="نام" htmlFor="c-first" required error={errors.first_name?.message}>
          <Input id="c-first" {...form.register("first_name")} />
        </FormField>
        <FormField label="نام خانوادگی" htmlFor="c-last" required error={errors.last_name?.message}>
          <Input id="c-last" {...form.register("last_name")} />
        </FormField>
        <FormField label="کد ملی" htmlFor="c-national" error={errors.national_id?.message}>
          <Input id="c-national" inputMode="numeric" dir="ltr" {...form.register("national_id")} />
        </FormField>
        <FormField label="نام پدر" htmlFor="c-father">
          <Input id="c-father" {...form.register("father_name")} />
        </FormField>
        <FormField label="تاریخ تولد">
          <Controller
            control={form.control}
            name="birth_date"
            render={({ field }) => (
              <JalaliDatePicker
                id="c-birth"
                value={field.value ?? ""}
                disabled={submitting}
                onChange={field.onChange}
              />
            )}
          />
        </FormField>
        <FormField label="معرف" htmlFor="c-referrer">
          <Input id="c-referrer" {...form.register("referrer")} />
        </FormField>
      </FormSection>

      <FormSection
        title="لاین‌های خدمات"
        description="مشتری می‌تواند هم‌زمان عضو چند لاین باشد."
        icon={Layers}
        contentClassName="sm:grid-cols-1"
      >
        <Controller
          control={form.control}
          name="service_line_ids"
          render={({ field }) => (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {(lines ?? [])
                  .filter((line) => line.is_active || field.value.includes(line.id))
                  .map((line) => {
                    const active = field.value.includes(line.id);

                    return (
                      <button
                        key={line.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          field.onChange(
                            active
                              ? field.value.filter((id) => id !== line.id)
                              : [...field.value, line.id],
                          )
                        }
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-caption transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                          active
                            ? "border-primary/40 bg-primary/12 font-medium text-primary"
                            : "border-border text-muted-foreground hover:bg-surface-2/60 hover:text-foreground",
                          !line.is_active && "opacity-70",
                        )}
                      >
                        {line.name}
                        {!line.is_active ? " (غیرفعال)" : ""}
                      </button>
                    );
                  })}
              </div>
              {errors.service_line_ids ? (
                <p className="text-[0.75rem] font-medium text-destructive" role="alert">
                  {errors.service_line_ids.message}
                </p>
              ) : (
                <p className="text-[0.75rem] text-muted-foreground">
                  {(watchedLineIds ?? []).length} لاین انتخاب شده است.
                </p>
              )}
            </div>
          )}
        />
      </FormSection>

      <FormSection
        title="شماره‌های تماس"
        description="می‌توانید چند شماره ثبت کنید و یکی را اصلی کنید."
        icon={Phone}
        contentClassName="sm:grid-cols-1"
      >
        <div className="space-y-2.5">
          {fields.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-surface-2/40 px-3 py-6 text-center text-caption text-muted-foreground">
              هنوز شماره‌ای ثبت نشده است.
            </p>
          ) : null}

          {fields.map((field, index) => (
            <div
              key={field.id}
              className="flex flex-wrap items-start gap-2 rounded-lg border border-border/60 bg-surface-2/40 p-2.5"
            >
              <div className="min-w-40 flex-1">
                <Input
                  placeholder="مثلاً ۰۹۱۲۱۱۱۸۹۹۸"
                  dir="ltr"
                  aria-label={`شمارهٔ تلفن ${index + 1}`}
                  {...form.register(`phones.${index}.phone`)}
                />
                {errors.phones?.[index]?.phone ? (
                  <p className="mt-1 text-[0.75rem] font-medium text-destructive" role="alert">
                    {errors.phones[index]?.phone?.message}
                  </p>
                ) : null}
              </div>
              <Input
                className="w-32"
                placeholder="برچسب"
                aria-label={`برچسب شمارهٔ ${index + 1}`}
                {...form.register(`phones.${index}.label`)}
              />
              <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-caption text-muted-foreground">
                <Checkbox
                  checked={Boolean(watchedPhones?.[index]?.is_primary)}
                  onCheckedChange={(checked) =>
                    form.setValue(`phones.${index}.is_primary`, Boolean(checked), {
                      shouldDirty: true,
                    })
                  }
                />
                اصلی
              </label>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="حذف شماره"
                onClick={() => remove(index)}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ phone: "", label: "", is_primary: fields.length === 0 })}
          >
            <Plus className="size-4" />
            افزودن شماره
          </Button>
        </div>
      </FormSection>

      <FormSection
        title="توضیحات"
        description="آدرس و یادداشت‌های داخلی"
        icon={StickyNote}
        contentClassName="sm:grid-cols-2"
      >
        <FormField label="آدرس" htmlFor="c-address">
          <Textarea id="c-address" rows={3} {...form.register("address")} />
        </FormField>
        <FormField label="یادداشت" htmlFor="c-notes">
          <Textarea id="c-notes" rows={3} {...form.register("notes")} />
        </FormField>
      </FormSection>

      <FormActions
        onCancel={() => router.push("/admin/customers")}
        submitting={submitting}
        extra={
          <span className="flex items-center gap-1.5">
            <FileText className="size-3.5" aria-hidden="true" />
            {isEdit ? "ویرایش پروندهٔ مشتری" : "ثبت پروندهٔ مشتری جدید"}
          </span>
        }
      />
    </form>
  );
}
