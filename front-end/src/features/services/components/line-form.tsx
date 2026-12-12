"use client";

import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="l-name">نام لاین</Label>
            <Input id="l-name" {...form.register("name")} />
            {form.formState.errors.name ? (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="l-description">توضیحات</Label>
            <Textarea id="l-description" rows={3} {...form.register("description")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="l-sort">ترتیب نمایش</Label>
              <Input
                id="l-sort"
                type="number"
                {...form.register("sort_order", { valueAsNumber: true })}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
              <Label htmlFor="l-active">فعال</Label>
              <Switch
                id="l-active"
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
