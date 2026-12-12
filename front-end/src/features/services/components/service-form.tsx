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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="s-line">لاین</Label>
              <NativeSelect
                id="s-line"
                {...form.register("service_line_id", { valueAsNumber: true })}
              >
                {(lines ?? []).map((line) => (
                  <option key={line.id} value={line.id}>
                    {line.name}
                  </option>
                ))}
              </NativeSelect>
              {form.formState.errors.service_line_id ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.service_line_id.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-name">نام سرویس</Label>
              <Input id="s-name" {...form.register("name")} />
              {form.formState.errors.name ? (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-duration">مدت (دقیقه)</Label>
              <Input
                id="s-duration"
                type="number"
                {...form.register("duration_minutes", { valueAsNumber: true })}
              />
              {form.formState.errors.duration_minutes ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.duration_minutes.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-price">قیمت (تومان)</Label>
              <Input
                id="s-price"
                type="number"
                {...form.register("price", { valueAsNumber: true })}
              />
              {form.formState.errors.price ? (
                <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="s-description">توضیحات</Label>
            <Textarea id="s-description" rows={3} {...form.register("description")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="s-sort">ترتیب نمایش</Label>
              <Input
                id="s-sort"
                type="number"
                {...form.register("sort_order", { valueAsNumber: true })}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
              <Label htmlFor="s-active">فعال</Label>
              <Switch
                id="s-active"
                checked={isActive}
                onCheckedChange={(checked: boolean) => form.setValue("is_active", checked)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/services")}
              disabled={submitting}
            >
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
