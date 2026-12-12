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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreateServiceLine, useUpdateServiceLine } from "../hooks";
import { serviceLineSchema, type ServiceLineFormValues } from "../schema";
import type { ServiceLine } from "../types";

export function LineFormDialog({
  open,
  onOpenChange,
  line,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  line: ServiceLine | null;
}) {
  const isEdit = Boolean(line);
  const create = useCreateServiceLine();
  const update = useUpdateServiceLine();

  const form = useForm<ServiceLineFormValues>({
    resolver: zodResolver(serviceLineSchema),
    defaultValues: { name: "", description: "", sort_order: 0, is_active: true },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      name: line?.name ?? "",
      description: line?.description ?? "",
      sort_order: line?.sort_order ?? 0,
      is_active: line?.is_active ?? true,
    });
  }, [open, line, form]);

  const isActive = useWatch({ control: form.control, name: "is_active" });
  const submitting = create.isPending || update.isPending;

  function onSubmit(values: ServiceLineFormValues) {
    const payload = {
      name: values.name,
      description: values.description ? values.description : null,
      sort_order: values.sort_order,
      is_active: values.is_active,
    };

    if (isEdit && line) {
      update.mutate({ id: line.id, payload }, { onSuccess: () => onOpenChange(false) });
    } else {
      create.mutate(payload, { onSuccess: () => onOpenChange(false) });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش لاین" : "افزودن لاین"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="line-name">نام لاین</Label>
            <Input id="line-name" {...form.register("name")} />
            {form.formState.errors.name ? (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="line-description">توضیحات</Label>
            <Textarea id="line-description" rows={3} {...form.register("description")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="line-sort">ترتیب نمایش</Label>
              <Input
                id="line-sort"
                type="number"
                {...form.register("sort_order", { valueAsNumber: true })}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
              <Label htmlFor="line-active">فعال</Label>
              <Switch
                id="line-active"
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
