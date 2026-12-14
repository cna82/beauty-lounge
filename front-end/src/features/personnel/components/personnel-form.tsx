"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Banknote,
  CalendarRange,
  ChevronDown,
  IdCard,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MoneyInput } from "@/components/ui/money-input";
import { NumericInput } from "@/components/ui/numeric-input";
import { FileUpload } from "@/components/ui/file-upload";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { FormActions, FormField, FormSection } from "@/components/form/form-layout";
import { applyServerErrors } from "@/lib/form-errors";
import { formatNumber, formatToman } from "@/lib/format";
import { cn } from "cn";
import { personnelSchema, type PersonnelFormValues } from "../schema";
import {
  PERSONNEL_TYPES,
  hasCustomerCounts,
  hasReferralCount,
  requiresGuarantor,
} from "../personnel-types";
import { computeSalary } from "../salary";
import { useCreatePersonnel, useUpdatePersonnel } from "../hooks";
import type { Personnel, PersonnelPayload } from "../types";
import { PhoneFieldRows, type PhoneRowError } from "./phone-field-rows";

function defaultsFrom(personnel?: Personnel | null): PersonnelFormValues {
  const salary = personnel?.salary;

  return {
    type: personnel?.type ?? "secretary",
    first_name: personnel?.first_name ?? "",
    last_name: personnel?.last_name ?? "",
    national_id: personnel?.national_id ?? "",
    address: personnel?.address ?? "",
    birth_date: personnel?.birth_date ?? "",
    start_date: personnel?.start_date ?? "",
    end_date: personnel?.end_date ?? "",
    safte_file: personnel?.safte_file ?? null,
    happy_customers: personnel?.happy_customers != null ? String(personnel.happy_customers) : "",
    unhappy_customers:
      personnel?.unhappy_customers != null ? String(personnel.unhappy_customers) : "",
    referral_count: personnel?.referral_count != null ? String(personnel.referral_count) : "",
    base_salary: salary?.base_salary ? String(salary.base_salary) : "",
    overtime_hours: salary?.overtime_hours ? String(salary.overtime_hours) : "",
    overtime_rate: salary?.overtime_rate ? String(salary.overtime_rate) : "",
    full_shifts: salary?.full_shifts ? String(salary.full_shifts) : "",
    commission: salary?.commission ? String(salary.commission) : "",
    bonus: salary?.bonus ? String(salary.bonus) : "",
    deduction: salary?.deduction ? String(salary.deduction) : "",
    phones: personnel?.phones.map((phone) => ({
      phone: phone.phone,
      label: phone.label ?? "",
      is_primary: phone.is_primary ?? false,
    })) ?? [{ phone: "", label: "", is_primary: true }],
    guarantor: {
      first_name: personnel?.guarantor?.first_name ?? "",
      last_name: personnel?.guarantor?.last_name ?? "",
      national_id: personnel?.guarantor?.national_id ?? "",
      address: personnel?.guarantor?.address ?? "",
      birth_date: personnel?.guarantor?.birth_date ?? "",
      image: personnel?.guarantor?.image ?? null,
      phones: personnel?.guarantor?.phones.map((phone) => ({
        phone: phone.phone,
        label: phone.label ?? "",
        is_primary: phone.is_primary ?? false,
      })) ?? [{ phone: "", label: "", is_primary: true }],
    },
  };
}

const num = (value: string): number => {
  const parsed = Number(value || 0);

  return Number.isFinite(parsed) ? parsed : 0;
};

export function PersonnelForm({ personnel }: { personnel?: Personnel | null }) {
  const router = useRouter();
  const isEdit = Boolean(personnel);
  const create = useCreatePersonnel();
  const update = useUpdatePersonnel();

  const form = useForm<PersonnelFormValues>({
    resolver: zodResolver(personnelSchema),
    defaultValues: defaultsFrom(personnel),
  });

  const values = useWatch({ control: form.control });
  const type = values.type ?? "secretary";
  const [guarantorOpen, setGuarantorOpen] = useState(true);

  const personnelPhones = useFieldArray({ control: form.control, name: "phones" });
  const guarantorPhones = useFieldArray({ control: form.control, name: "guarantor.phones" });

  const watchedPhones = values.phones ?? [];
  const watchedGuarantorPhones = values.guarantor?.phones ?? [];
  const submitting = create.isPending || update.isPending;
  const errors = form.formState.errors;

  const breakdown = computeSalary({
    base_salary: values.base_salary ?? "",
    overtime_hours: values.overtime_hours ?? "",
    overtime_rate: values.overtime_rate ?? "",
    full_shifts: values.full_shifts ?? "",
    commission: values.commission ?? "",
    bonus: values.bonus ?? "",
    deduction: values.deduction ?? "",
  });

  const guarantorPhonesError = (() => {
    const value = errors.guarantor?.phones as unknown;
    if (value && typeof value === "object" && "message" in value) {
      return (value as { message?: string }).message;
    }

    return undefined;
  })();

  function onSubmit(formValues: PersonnelFormValues) {
    const payload: PersonnelPayload = {
      type: formValues.type,
      first_name: formValues.first_name,
      last_name: formValues.last_name,
      national_id: formValues.national_id,
      address: formValues.address?.trim() ? formValues.address : null,
      birth_date: formValues.birth_date || null,
      start_date: formValues.start_date || null,
      end_date: formValues.end_date || null,
      safte_file_id: formValues.safte_file?.id ?? null,
      happy_customers: hasCustomerCounts(formValues.type) ? num(formValues.happy_customers) : null,
      unhappy_customers: hasCustomerCounts(formValues.type)
        ? num(formValues.unhappy_customers)
        : null,
      referral_count: hasReferralCount(formValues.type) ? num(formValues.referral_count) : null,
      base_salary: num(formValues.base_salary),
      overtime_hours: num(formValues.overtime_hours),
      overtime_rate: num(formValues.overtime_rate),
      full_shifts: num(formValues.full_shifts),
      commission: num(formValues.commission),
      bonus: num(formValues.bonus),
      deduction: num(formValues.deduction),
      phones: formValues.phones.map((phone) => ({
        phone: phone.phone,
        label: phone.label || null,
        is_primary: Boolean(phone.is_primary),
      })),
      guarantor: requiresGuarantor(formValues.type)
        ? {
            first_name: formValues.guarantor.first_name ?? "",
            last_name: formValues.guarantor.last_name ?? "",
            national_id: formValues.guarantor.national_id || null,
            address: formValues.guarantor.address?.trim() ? formValues.guarantor.address : null,
            birth_date: formValues.guarantor.birth_date || null,
            image_file_id: formValues.guarantor.image?.id ?? null,
            phones: formValues.guarantor.phones.map((phone) => ({
              phone: phone.phone,
              label: phone.label || null,
              is_primary: Boolean(phone.is_primary),
            })),
          }
        : null,
    };

    const onError = (error: unknown) => applyServerErrors(error, form.setError);
    const goBack = () => router.push("/admin/personnel");

    if (isEdit && personnel) {
      update.mutate({ id: personnel.id, payload }, { onSuccess: goBack, onError });
    } else {
      create.mutate(payload, { onSuccess: goBack, onError });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* Step 1 — personnel type */}
      <Card className="p-(--card-spacing)">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Users className="size-[18px]" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-base font-semibold tracking-tight">نوع پرسنل</h2>
            <p className="mt-1 text-caption text-muted-foreground">
              ابتدا نوع پرسنل را انتخاب کنید؛ فیلدهای مربوطه نمایش داده می‌شوند.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {PERSONNEL_TYPES.map((meta) => {
            const Icon = meta.icon;
            const active = type === meta.value;
            return (
              <button
                key={meta.value}
                type="button"
                onClick={() =>
                  form.setValue("type", meta.value, { shouldDirty: true, shouldValidate: true })
                }
                aria-pressed={active}
                className={cn(
                  "group/type flex flex-col items-start gap-2 rounded-xl border p-3 text-start transition-[color,background-color,border-color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active
                    ? "border-primary/40 bg-primary/[0.07] shadow-soft"
                    : "border-border bg-card hover:border-primary/30 hover:bg-accent/40",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-2 text-muted-foreground",
                  )}
                >
                  <Icon className="size-[18px]" />
                </span>
                <span className="text-caption font-semibold text-foreground">{meta.label}</span>
                <span className="text-[0.6875rem] leading-5 text-muted-foreground">
                  {meta.description}
                </span>
              </button>
            );
          })}
        </div>
        {errors.type ? (
          <p className="mt-2 text-[0.75rem] font-medium text-destructive" role="alert">
            {errors.type.message}
          </p>
        ) : null}
      </Card>

      <FormSection
        title="مشخصات فردی"
        description="اطلاعات هویتی و راه‌های تماس پرسنل"
        icon={IdCard}
      >
        <FormField label="نام" htmlFor="p-first" required error={errors.first_name?.message}>
          <Input id="p-first" {...form.register("first_name")} />
        </FormField>
        <FormField label="نام خانوادگی" htmlFor="p-last" required error={errors.last_name?.message}>
          <Input id="p-last" {...form.register("last_name")} />
        </FormField>
        <FormField label="کد ملی" htmlFor="p-national" required error={errors.national_id?.message}>
          <Controller
            control={form.control}
            name="national_id"
            render={({ field }) => (
              <NumericInput
                id="p-national"
                value={field.value}
                onValueChange={field.onChange}
                maxDigits={10}
                placeholder="۱۰ رقم"
              />
            )}
          />
        </FormField>
        <FormField label="تاریخ تولد">
          <Controller
            control={form.control}
            name="birth_date"
            render={({ field }) => (
              <JalaliDatePicker
                id="p-birth"
                value={field.value ?? ""}
                onChange={field.onChange}
                quickSelect
                disabled={submitting}
              />
            )}
          />
        </FormField>

        <FormField label="شماره‌های تماس" full>
          <PhoneFieldRows
            rows={personnelPhones.fields}
            errors={errors.phones as PhoneRowError[] | undefined}
            registerPhone={(index) => form.register(`phones.${index}.phone`)}
            registerLabel={(index) => form.register(`phones.${index}.label`)}
            isPrimary={(index) => Boolean(watchedPhones[index]?.is_primary)}
            onPrimaryChange={(index, value) =>
              form.setValue(`phones.${index}.is_primary`, value, { shouldDirty: true })
            }
            onRemove={personnelPhones.remove}
            onAdd={() => personnelPhones.append({ phone: "", label: "", is_primary: false })}
            disabled={submitting}
          />
        </FormField>

        <FormField label="آدرس" full error={errors.address?.message}>
          <Textarea rows={3} placeholder="آدرس محل سکونت" {...form.register("address")} />
        </FormField>
      </FormSection>

      <FormSection
        title="بازهٔ همکاری"
        description="تاریخ شروع و پایان قرارداد پرسنل"
        icon={CalendarRange}
      >
        <FormField label="تاریخ شروع کار">
          <Controller
            control={form.control}
            name="start_date"
            render={({ field }) => (
              <JalaliDatePicker
                id="p-start"
                value={field.value ?? ""}
                onChange={field.onChange}
                disabled={submitting}
              />
            )}
          />
        </FormField>
        <FormField label="تاریخ پایان کار" error={errors.end_date?.message}>
          <Controller
            control={form.control}
            name="end_date"
            render={({ field }) => (
              <JalaliDatePicker
                id="p-end"
                value={field.value ?? ""}
                onChange={field.onChange}
                min={values.start_date || undefined}
                invalid={Boolean(errors.end_date)}
                disabled={submitting}
              />
            )}
          />
        </FormField>
        <FormField label="عکس سفته" hint="تصویر سفته را بارگذاری کنید." full>
          <Controller
            control={form.control}
            name="safte_file"
            render={({ field }) => (
              <FileUpload
                value={field.value}
                onChange={field.onChange}
                disabled={submitting}
                emptyLabel="تصویر سفته را اینجا رها کنید"
              />
            )}
          />
        </FormField>
      </FormSection>

      {hasCustomerCounts(type) || hasReferralCount(type) ? (
        <FormSection
          title={hasReferralCount(type) ? "آمار مراجعین" : "آمار مشتریان"}
          description={
            hasReferralCount(type)
              ? "تعداد مراجعین این پزشک"
              : "تعداد مشتریان راضی و ناراضی؛ جمع کل خودکار محاسبه می‌شود."
          }
          icon={TrendingUp}
        >
          {hasCustomerCounts(type) ? (
            <>
              <FormField label="مشتریان راضی" required error={errors.happy_customers?.message}>
                <Controller
                  control={form.control}
                  name="happy_customers"
                  render={({ field }) => (
                    <NumericInput value={field.value} onValueChange={field.onChange} persian />
                  )}
                />
              </FormField>
              <FormField label="مشتریان ناراضی" required error={errors.unhappy_customers?.message}>
                <Controller
                  control={form.control}
                  name="unhappy_customers"
                  render={({ field }) => (
                    <NumericInput value={field.value} onValueChange={field.onChange} persian />
                  )}
                />
              </FormField>
              <FormField label="جمع کل مشتریان" hint="به‌صورت خودکار محاسبه می‌شود.">
                <div className="flex h-9 items-center rounded-lg border border-border bg-surface-2/60 px-3 text-sm font-semibold tabular">
                  {formatNumber(
                    num(values.happy_customers ?? "") + num(values.unhappy_customers ?? ""),
                  )}
                </div>
              </FormField>
            </>
          ) : null}

          {hasReferralCount(type) ? (
            <FormField label="تعداد مراجعین" required error={errors.referral_count?.message}>
              <Controller
                control={form.control}
                name="referral_count"
                render={({ field }) => (
                  <NumericInput value={field.value} onValueChange={field.onChange} persian />
                )}
              />
            </FormField>
          ) : null}
        </FormSection>
      ) : null}

      <FormSection
        title="حقوق و مزایا"
        description="مبالغ به تومان؛ جمع کل به‌صورت زنده محاسبه می‌شود."
        icon={Banknote}
        contentClassName="grid-cols-1 lg:grid-cols-[1fr_18rem]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="حقوق ثابت" error={errors.base_salary?.message}>
            <Controller
              control={form.control}
              name="base_salary"
              render={({ field }) => (
                <MoneyInput value={field.value} onValueChange={field.onChange} />
              )}
            />
          </FormField>
          <FormField label="نرخ هر ساعت اضافه‌کار" error={errors.overtime_rate?.message}>
            <Controller
              control={form.control}
              name="overtime_rate"
              render={({ field }) => (
                <MoneyInput value={field.value} onValueChange={field.onChange} />
              )}
            />
          </FormField>
          <FormField label="اضافه‌کار (ساعت)" error={errors.overtime_hours?.message}>
            <Controller
              control={form.control}
              name="overtime_hours"
              render={({ field }) => (
                <NumericInput value={field.value} onValueChange={field.onChange} persian />
              )}
            />
          </FormField>
          <FormField
            label="اضافه شیفت (تعداد)"
            hint="هر شیفت کامل = ۸ ساعت"
            error={errors.full_shifts?.message}
          >
            <Controller
              control={form.control}
              name="full_shifts"
              render={({ field }) => (
                <NumericInput value={field.value} onValueChange={field.onChange} persian />
              )}
            />
          </FormField>
          <FormField label="پورسانت" error={errors.commission?.message}>
            <Controller
              control={form.control}
              name="commission"
              render={({ field }) => (
                <MoneyInput value={field.value} onValueChange={field.onChange} />
              )}
            />
          </FormField>
          <FormField label="پاداش" error={errors.bonus?.message}>
            <Controller
              control={form.control}
              name="bonus"
              render={({ field }) => (
                <MoneyInput value={field.value} onValueChange={field.onChange} />
              )}
            />
          </FormField>
          <FormField label="کسری" error={errors.deduction?.message}>
            <Controller
              control={form.control}
              name="deduction"
              render={({ field }) => (
                <MoneyInput value={field.value} onValueChange={field.onChange} />
              )}
            />
          </FormField>
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <div className="relative overflow-hidden rounded-xl bg-brand-gradient p-5 text-primary-foreground shadow-brand">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-10 -top-16 size-40 rounded-full bg-white/10 blur-2xl"
            />
            <p className="text-overline tracking-wider text-primary-foreground/75 uppercase">
              جمع کل حقوق
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular">
              {formatToman(breakdown.total)}
            </p>
            <dl className="mt-4 space-y-1.5 border-t border-white/15 pt-3 text-caption">
              <div className="flex items-center justify-between">
                <dt className="text-primary-foreground/75">مبلغ اضافه‌کار</dt>
                <dd className="tabular">{formatNumber(breakdown.overtime_pay)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-primary-foreground/75">مبلغ اضافه شیفت</dt>
                <dd className="tabular">{formatNumber(breakdown.full_shift_pay)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </FormSection>

      {requiresGuarantor(type) ? (
        <Card className="overflow-visible">
          <button
            type="button"
            onClick={() => setGuarantorOpen((open) => !open)}
            aria-expanded={guarantorOpen}
            className="flex w-full items-center gap-3 rounded-t-xl px-(--card-spacing) py-(--card-spacing) text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold">
              <ShieldCheck className="size-[18px]" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-base font-semibold tracking-tight">
                اطلاعات ضامن
              </span>
              <span className="mt-1 block text-caption text-muted-foreground">
                برای این نوع پرسنل ثبت اطلاعات ضامن الزامی است.
              </span>
            </span>
            <ChevronDown
              className={cn(
                "size-4 text-muted-foreground transition-transform duration-200",
                guarantorOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>

          {guarantorOpen ? (
            <div className="animate-content-enter px-(--card-spacing) pb-(--card-spacing)">
              <div className="grid gap-4 border-t border-border/70 pt-(--card-spacing) sm:grid-cols-2">
                <FormField label="نام ضامن" required error={errors.guarantor?.first_name?.message}>
                  <Input {...form.register("guarantor.first_name")} />
                </FormField>
                <FormField
                  label="نام خانوادگی ضامن"
                  required
                  error={errors.guarantor?.last_name?.message}
                >
                  <Input {...form.register("guarantor.last_name")} />
                </FormField>
                <FormField
                  label="کد ملی ضامن"
                  required
                  error={errors.guarantor?.national_id?.message}
                >
                  <Controller
                    control={form.control}
                    name="guarantor.national_id"
                    render={({ field }) => (
                      <NumericInput
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        maxDigits={10}
                        placeholder="۱۰ رقم"
                      />
                    )}
                  />
                </FormField>
                <FormField label="تاریخ تولد ضامن">
                  <Controller
                    control={form.control}
                    name="guarantor.birth_date"
                    render={({ field }) => (
                      <JalaliDatePicker
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        quickSelect
                        disabled={submitting}
                      />
                    )}
                  />
                </FormField>

                <FormField label="شماره‌های تماس ضامن" full error={guarantorPhonesError}>
                  <PhoneFieldRows
                    rows={guarantorPhones.fields}
                    errors={errors.guarantor?.phones as unknown as PhoneRowError[] | undefined}
                    registerPhone={(index) => form.register(`guarantor.phones.${index}.phone`)}
                    registerLabel={(index) => form.register(`guarantor.phones.${index}.label`)}
                    isPrimary={(index) => Boolean(watchedGuarantorPhones[index]?.is_primary)}
                    onPrimaryChange={(index, value) =>
                      form.setValue(`guarantor.phones.${index}.is_primary`, value, {
                        shouldDirty: true,
                      })
                    }
                    onRemove={guarantorPhones.remove}
                    onAdd={() =>
                      guarantorPhones.append({ phone: "", label: "", is_primary: false })
                    }
                    disabled={submitting}
                  />
                </FormField>

                <FormField label="آدرس ضامن" full>
                  <Textarea rows={2} {...form.register("guarantor.address")} />
                </FormField>
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}

      <FormActions
        onCancel={() => router.push("/admin/personnel")}
        submitting={submitting}
        extra={
          <span className="flex items-center gap-1.5">
            <Banknote className="size-3.5" aria-hidden="true" />
            جمع کل: <b className="tabular">{formatToman(breakdown.total)}</b>
          </span>
        }
      />
    </form>
  );
}
