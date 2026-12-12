"use client";

import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { Textarea } from "@/components/ui/textarea";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { TimeField } from "@/components/time-field";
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
      date: initial.date,
      time: initial.time,
      notes: visit?.notes ?? "",
    },
  });

  const serviceId = useWatch({ control: form.control, name: "service_id" });
  const dateValue = useWatch({ control: form.control, name: "date" });
  const timeValue = useWatch({ control: form.control, name: "time" });
  const selectedService = (services?.data ?? []).find((item) => item.id === Number(serviceId));
  const submitting = create.isPending || update.isPending;

  function onSubmit(values: VisitFormValues) {
    const payload = {
      customer_id: values.customer_id,
      service_id: values.service_id,
      expert_id: values.expert_id || null,
      price: values.price,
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
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="v-customer">مشتری</Label>
              <NativeSelect
                id="v-customer"
                {...form.register("customer_id", { valueAsNumber: true })}
              >
                <option value={0}>— انتخاب مشتری —</option>
                {(customers?.data ?? []).map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.file_number} — {customer.full_name}
                  </option>
                ))}
              </NativeSelect>
              {form.formState.errors.customer_id ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.customer_id.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="v-service">خدمت</Label>
              <NativeSelect
                id="v-service"
                {...form.register("service_id", { valueAsNumber: true })}
              >
                <option value={0}>— انتخاب خدمت —</option>
                {(services?.data ?? []).map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} ({service.service_line?.name ?? "-"})
                  </option>
                ))}
              </NativeSelect>
              {selectedService ? (
                <p className="text-xs text-muted-foreground">
                  قیمت پیش‌فرض: {formatToman(selectedService.price)}
                </p>
              ) : null}
              {form.formState.errors.service_id ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.service_id.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="v-expert">کارشناس (اختیاری)</Label>
              <NativeSelect id="v-expert" {...form.register("expert_id", { valueAsNumber: true })}>
                <option value={0}>— بدون کارشناس —</option>
                {(experts ?? []).map((expert) => (
                  <option key={expert.id} value={expert.id}>
                    {expert.name ?? expert.phone}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-2">
              <Label htmlFor="v-price">قیمت (تومان)</Label>
              <Input
                id="v-price"
                type="number"
                placeholder="خالی = قیمت خدمت"
                {...form.register("price", { valueAsNumber: true })}
              />
              {form.formState.errors.price ? (
                <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>تاریخ انجام</Label>
              <JalaliDatePicker
                value={dateValue ?? ""}
                onChange={(value) => form.setValue("date", value, { shouldValidate: true })}
              />
              {form.formState.errors.date ? (
                <p className="text-xs text-destructive">{form.formState.errors.date.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>ساعت انجام</Label>
              <TimeField
                value={timeValue ?? "12:00"}
                onChange={(value) => form.setValue("time", value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="v-notes">یادداشت</Label>
            <Textarea id="v-notes" rows={2} {...form.register("notes")} />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.push("/admin/visits")}>
              انصراف
            </Button>
            <Button type="submit" disabled={submitting}>
              <Save className="size-4" />
              {submitting ? "در حال ذخیره…" : "ذخیره"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
