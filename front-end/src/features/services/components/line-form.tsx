"use client";

import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Layers, Tag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { FormActions, FormField, FormSection } from "@/components/form/form-layout";
import { useCreateServiceLine, useUpdateServiceLine } from "../hooks";
import { serviceLineSchema, type ServiceLineFormValues } from "../schema";
import type { ServiceLine } from "../types";

export function LineForm({ line }: { line?: ServiceLine | null }) {
  const router = useRouter();
  const isEdit = Boolean(line);
  const create = useCreateServiceLine();
  const update = useUpdateServiceLine();

  const form = useForm<ServiceLineFormValues>({
    resolver: zodResolver(serviceLineSchema),
    defaultValues: {
      name: line?.name ?? "",
      description: line?.description ?? "",
      sort_order: line?.sort_order ?? 0,
      is_active: line?.is_active ?? true,
    },
  });

  const isActive = useWatch({ control: form.control, name: "is_active" });
  const submitting = create.isPending || update.isPending;
  const errors = form.formState.errors;

  function onSubmit(values: ServiceLineFormValues) {
    const payload = {
      name: values.name,
      description: values.description ? values.description : null,
      sort_order: values.sort_order,
      is_active: values.is_active,
    };

    const goBack = () => router.push("/admin/services");
    if (isEdit && line) {
      update.mutate({ id: line.id, payload }, { onSuccess: goBack });
    } else {
      create.mutate(payload, { onSuccess: goBack });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormSection title="مشخصات لاین" description="نام، توضیحات و ترتیب نمایش" icon={Layers}>
        <FormField label="نام لاین" htmlFor="l-name" required error={errors.name?.message} full>
          <Input id="l-name" {...form.register("name")} />
        </FormField>
        <FormField label="توضیحات" htmlFor="l-description" full>
          <Textarea id="l-description" rows={3} {...form.register("description")} />
        </FormField>
        <FormField label="ترتیب نمایش" htmlFor="l-sort">
          <div className="relative">
            <Tag
              className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="l-sort"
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
              لاین غیرفعال در لیست‌ها کم‌رنگ می‌شود.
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
