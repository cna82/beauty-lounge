"use client";

import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Boxes, CalendarDays, Clock, Coins, Receipt, TrendingUp, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { TimeField } from "@/components/time-field";
import { FormActions, FormField, FormSection } from "@/components/form/form-layout";
import { useCustomers } from "@/features/customers/hooks";
import { useServices } from "@/features/services/hooks";
import { formatToman } from "@/lib/format";
import { useCreateVisit, useExpertOptions, useUpdateVisit } from "../hooks";
import { visitSchema, type VisitFormValues } from "../schema";
import type { Visit } from "../types";

function splitDateTime(value: string | undefined): { date: string; time: string } {
  if (!value) return { date: "", time: "12:00" };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { date: "", time: "12:00" };
  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

export function VisitForm({ visit }: { visit?: Visit | null }) {
  const router = useRouter();
  const isEdit = Boolean(visit);
  const create = useCreateVisit();
  const update = useUpdateVisit();

  const { data: customers } = useCustomers({ per_page: 100 });
  const { data: services } = useServices({ per_page: 100 });
  const { data: experts } = useExpertOptions();

  const initial = splitDateTime(visit?.performed_at);

  const form = useForm<VisitFormValues>({
    resolver: zodResolver(visitSchema),
    defaultValues: {
      customer_id: visit?.customer_id ?? 0,
      service_id: visit?.service_id ?? 0,
      expert_id: visit?.expert_id ?? undefined,
      price: visit?.price ?? undefined,
      material_cost: visit?.material_cost ?? undefined,
      date: initial.date,
      time: initial.time,
      notes: visit?.notes ?? "",
    },
  });

  const serviceId = useWatch({ control: form.control, name: "service_id" });
  const customerId = useWatch({ control: form.control, name: "customer_id" });
  const dateValue = useWatch({ control: form.control, name: "date" });
  const timeValue = useWatch({ control: form.control, name: "time" });
  const priceValue = useWatch({ control: form.control, name: "price" });
  const materialCostValue = useWatch({ control: form.control, name: "material_cost" });
  const selectedService = (services?.data ?? []).find((item) => item.id === Number(serviceId));
  const selectedCustomer = (customers?.data ?? []).find((item) => item.id === Number(customerId));
  const submitting = create.isPending || update.isPending;
  const errors = form.formState.errors;

  const charged = Number(priceValue) || 0;
  const material = Number(materialCostValue) || 0;
  const profit = charged - material;

  function onSubmit(values: VisitFormValues) {
    const payload = {
      customer_id: values.customer_id,
      service_id: values.service_id,
      expert_id: values.expert_id || null,
      price: values.price,
      material_cost: values.material_cost,
      performed_at: `${values.date} ${values.time}`,
      notes: values.notes ? values.notes : null,
    };

    if (isEdit && visit) {
      update.mutate({ id: visit.id, payload }, { onSuccess: () => router.push("/admin/visits") });
    } else {
      create.mutate(payload, { onSuccess: () => router.push("/admin/visits") });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormSection
        title="مشتری و خدمت"
        description="انتخاب پروندهٔ مشتری و سرویس انجام‌شده"
        icon={UserRound}
      >
        <FormField label="مشتری" required error={errors.customer_id?.message}>
          <NativeSelect
            aria-label="مشتری"
            {...form.register("customer_id", { valueAsNumber: true })}
          >
            <option value={0}>— انتخاب مشتری —</option>
            {(customers?.data ?? []).map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.file_number} — {customer.full_name}
              </option>
            ))}
          </NativeSelect>
        </FormField>

        <FormField
          label="خدمت"
          required
          error={errors.service_id?.message}
          hint={selectedService ? `قیمت پیش‌فرض: ${formatToman(selectedService.price)}` : undefined}
        >
          <NativeSelect aria-label="خدمت" {...form.register("service_id", { valueAsNumber: true })}>
            <option value={0}>— انتخاب خدمت —</option>
            {(services?.data ?? []).map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} ({service.service_line?.name ?? "-"})
              </option>
            ))}
          </NativeSelect>
        </FormField>

        <FormField label="کارشناس (اختیاری)">
          <NativeSelect
            aria-label="کارشناس"
            {...form.register("expert_id", { valueAsNumber: true })}
          >
            <option value={0}>— بدون کارشناس —</option>
            {(experts ?? []).map((expert) => (
              <option key={expert.id} value={expert.id}>
                {expert.name ?? expert.phone}
              </option>
            ))}
          </NativeSelect>
        </FormField>

        <FormField label="قیمت (تومان)" error={errors.price?.message} hint="خالی بماند = قیمت خدمت">
          <div className="relative">
            <Coins
              className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              dir="ltr"
              className="ps-9 text-start"
              placeholder="خالی = قیمت خدمت"
              {...form.register("price", { valueAsNumber: true })}
            />
          </div>
        </FormField>

        <FormField
          label="هزینهٔ مصرفی (تومان)"
          error={errors.material_cost?.message}
          hint="هزینهٔ مواد و متریال مصرف‌شده در همین مراجعه"
        >
          <div className="relative">
            <Boxes
              className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              dir="ltr"
              className="ps-9 text-start"
              inputMode="numeric"
              placeholder="مثلاً ۱۲۰۰۰۰"
              {...form.register("material_cost", { valueAsNumber: true })}
            />
          </div>
        </FormField>

        {charged > 0 || material > 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-surface-2/40 px-3 py-2.5 text-caption sm:col-span-2">
            <TrendingUp className="size-4 text-primary" aria-hidden="true" />
            <span className="text-muted-foreground">سود این مراجعه:</span>
            <span className="font-medium tabular">{formatToman(Math.max(profit, 0))}</span>
            <span className="ms-auto text-muted-foreground tabular">
              دریافتی {formatToman(charged)} − مواد {formatToman(material)}
            </span>
          </div>
        ) : null}

        {selectedCustomer ? (
          <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-surface-2/40 px-3 py-2.5 text-caption sm:col-span-2">
            <Badge variant="default" className="tabular">
              {selectedCustomer.file_number}
            </Badge>
            <span className="font-medium">{selectedCustomer.full_name}</span>
            {selectedCustomer.phones[0]?.phone ? (
              <bdi dir="ltr" className="ms-auto text-muted-foreground tabular">
                {selectedCustomer.phones[0].phone}
              </bdi>
            ) : null}
          </div>
        ) : null}
      </FormSection>

      <FormSection
        title="زمان انجام"
        description="تاریخ و ساعت دقیق انجام خدمت"
        icon={CalendarDays}
      >
        <FormField label="تاریخ انجام" required error={errors.date?.message}>
          <JalaliDatePicker
            value={dateValue ?? ""}
            onChange={(value) => form.setValue("date", value, { shouldValidate: true })}
          />
        </FormField>
        <FormField label="ساعت انجام">
          <div className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <TimeField
              value={timeValue ?? "12:00"}
              onChange={(value) => form.setValue("time", value)}
            />
          </div>
        </FormField>
        <FormField label="یادداشت" full>
          <Textarea rows={3} {...form.register("notes")} />
        </FormField>
      </FormSection>

      <FormActions
        onCancel={() => router.push("/admin/visits")}
        submitting={submitting}
        extra={
          <span className="flex items-center gap-1.5">
            <Receipt className="size-3.5" aria-hidden="true" />
            {isEdit ? "ویرایش خدمت ثبت‌شده" : "ثبت خدمت جدید"}
          </span>
        }
      />
    </form>
  );
}
