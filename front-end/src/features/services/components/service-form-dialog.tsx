"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreateService, useUpdateService } from "../hooks";
import { serviceSchema, type ServiceFormValues } from "../schema";
import type { Service, ServiceLine } from "../types";

export function ServiceFormDialog({
  open,
  onOpenChange,
  service,
  lines,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
  lines: ServiceLine[];
}) {
  const isEdit = Boolean(service);
  const create = useCreateService();
  const update = useUpdateService();

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      service_line_id: 0,
      name: "",
      description: "",
      duration_minutes: 30,
      price: 0,
      sort_order: 0,
      is_active: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      service_line_id: service?.service_line_id ?? lines[0]?.id ?? 0,
      name: service?.name ?? "",
      description: service?.description ?? "",
      duration_minutes: service?.duration_minutes ?? 30,
      price: service?.price ?? 0,
      sort_order: service?.sort_order ?? 0,
      is_active: service?.is_active ?? true,
    });
  }, [open, service, lines, form]);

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

    if (isEdit && service) {
      update.mutate({ id: service.id, payload }, { onSuccess: () => onOpenChange(false) });
    } else {
      create.mutate(payload, { onSuccess: () => onOpenChange(false) });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش سرویس" : "افزودن سرویس"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="service-line">لاین</Label>
            <NativeSelect
              id="service-line"
              {...form.register("service_line_id", { valueAsNumber: true })}
            >
              {lines.map((line) => (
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
            <Label htmlFor="service-name">نام سرویس</Label>
            <Input id="service-name" {...form.register("name")} />
            {form.formState.errors.name ? (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="service-duration">مدت (دقیقه)</Label>
              <Input
                id="service-duration"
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
              <Label htmlFor="service-price">قیمت (تومان)</Label>
              <Input
                id="service-price"
                type="number"
                {...form.register("price", { valueAsNumber: true })}
              />
              {form.formState.errors.price ? (
                <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>
              ) : null}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="service-description">توضیحات</Label>
            <Textarea id="service-description" rows={3} {...form.register("description")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="service-sort">ترتیب نمایش</Label>
              <Input
                id="service-sort"
                type="number"
                {...form.register("sort_order", { valueAsNumber: true })}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
              <Label htmlFor="service-active">فعال</Label>
              <Switch
                id="service-active"
                checked={isActive}
                onCheckedChange={(checked: boolean) => form.setValue("is_active", checked)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              انصراف
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "در حال ذخیره…" : "ذخیره"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
