"use client";

import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Coins, Sparkles, Tag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { FormActions, FormField, FormSection } from "@/components/form/form-layout";
import { useCreateService, useServiceLines, useUpdateService } from "../hooks";
import { serviceSchema, type ServiceFormValues } from "../schema";
import type { Service } from "../types";

export function ServiceForm({ service }: { service?: Service | null }) {
  const router = useRouter();
  const isEdit = Boolean(service);
  const { data: lines } = useServiceLines();
  const create = useCreateService();
  const update = useUpdateService();

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      service_line_id: service?.service_line_id ?? 0,
      name: service?.name ?? "",
      description: service?.description ?? "",
      duration_minutes: service?.duration_minutes ?? 30,
      price: service?.price ?? 0,
      sort_order: service?.sort_order ?? 0,
      is_active: service?.is_active ?? true,
    },
  });

  const isActive = useWatch({ control: form.control, name: "is_active" });
  const submitting = create.isPending || update.isPending;
  const errors = form.formState.errors;

  function onSubmit(values: ServiceFormValues) {
    const payload = {
      service_line_id: values.service_line_id,
      name: values.name,
      description: values.description ? values.description : null,
      duration_minutes: values.duration_minutes,
      price: values.price,
      sort_order: values.sort_order,
      is_active: values.is_active,
    };

    const goBack = () => router.push("/admin/services");
    if (isEdit && service) {
      update.mutate({ id: service.id, payload }, { onSuccess: goBack });
    } else {
      create.mutate(payload, { onSuccess: goBack });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormSection title="مشخصات سرویس" description="نام، لاین و توضیحات" icon={Sparkles}>
        <FormField label="لاین" required error={errors.service_line_id?.message}>
          <NativeSelect
            aria-label="لاین"
            {...form.register("service_line_id", { valueAsNumber: true })}
          >
            {(lines ?? []).map((line) => (
              <option key={line.id} value={line.id}>
                {line.name}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField label="نام سرویس" htmlFor="s-name" required error={errors.name?.message}>
          <Input id="s-name" {...form.register("name")} />
        </FormField>
        <FormField label="توضیحات" htmlFor="s-description" full>
          <Textarea id="s-description" rows={3} {...form.register("description")} />
        </FormField>
      </FormSection>

      <FormSection title="مدت و قیمت" description="زمان لازم و مبلغ سرویس" icon={Coins}>
        <FormField
          label="مدت (دقیقه)"
          htmlFor="s-duration"
          required
          error={errors.duration_minutes?.message}
        >
          <div className="relative">
            <Clock
              className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="s-duration"
              type="number"
              className="ps-9"
              {...form.register("duration_minutes", { valueAsNumber: true })}
            />
          </div>
        </FormField>
        <FormField label="قیمت (تومان)" htmlFor="s-price" required error={errors.price?.message}>
          <Input
            id="s-price"
            type="number"
            dir="ltr"
            className="text-start"
            {...form.register("price", { valueAsNumber: true })}
          />
        </FormField>
        <FormField
          label="ترتیب نمایش"
          htmlFor="s-sort"
          hint="عدد کوچک‌تر بالاتر نمایش داده می‌شود."
        >
          <div className="relative">
            <Tag
              className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="s-sort"
              type="number"
              className="ps-9"
              {...form.register("sort_order", { valueAsNumber: true })}
            />
          </div>
        </FormField>
        <div className="flex items-center justify-between rounded-lg border border-border/70 bg-surface-2/40 px-3.5 py-3">
          <div>
            <p className="text-caption font-medium">فعال باشد</p>
            <p className="text-[0.75rem] text-muted-foreground">
              سرویس‌های غیرفعال در نوبت‌دهی نمایش داده نمی‌شوند.
            </p>
          </div>
          <Switch
            checked={isActive}
            aria-label="فعال"
            onCheckedChange={(checked: boolean) => form.setValue("is_active", checked)}
          />
        </div>
      </FormSection>

      <FormActions onCancel={() => router.push("/admin/services")} submitting={submitting} />
    </form>
  );
}
