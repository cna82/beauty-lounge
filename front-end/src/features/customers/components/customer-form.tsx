"use client";

import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { Textarea } from "@/components/ui/textarea";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { useServiceLines } from "@/features/services/hooks";
import { useCreateCustomer, useUpdateCustomer } from "../hooks";
import { customerSchema, type CustomerFormValues } from "../schema";
import type { Customer } from "../types";

export function CustomerForm({ customer }: { customer?: Customer | null }) {
  const router = useRouter();
  const isEdit = Boolean(customer);
  const { data: lines } = useServiceLines();
  const create = useCreateCustomer();
  const update = useUpdateCustomer();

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
      service_line_id: customer?.service_line_id ?? 0,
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

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "phones" });
  const submitting = create.isPending || update.isPending;

  function onSubmit(values: CustomerFormValues) {
    const payload = {
      file_number: values.file_number ? Number(values.file_number) : undefined,
      first_name: values.first_name,
      last_name: values.last_name,
      national_id: values.national_id ? values.national_id : null,
      father_name: values.father_name ? values.father_name : null,
      address: values.address ? values.address : null,
      birth_date: values.birth_date ? values.birth_date : null,
      service_line_id: values.service_line_id,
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
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="c-file">شمارهٔ پرونده</Label>
              <Input
                id="c-file"
                inputMode="numeric"
                placeholder="خودکار"
                {...form.register("file_number")}
              />
              {form.formState.errors.file_number ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.file_number.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-first">نام</Label>
              <Input id="c-first" {...form.register("first_name")} />
              {form.formState.errors.first_name ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.first_name.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-last">نام خانوادگی</Label>
              <Input id="c-last" {...form.register("last_name")} />
              {form.formState.errors.last_name ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.last_name.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="c-national">کد ملی</Label>
              <Input
                id="c-national"
                inputMode="numeric"
                dir="ltr"
                {...form.register("national_id")}
              />
              {form.formState.errors.national_id ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.national_id.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-father">نام پدر</Label>
              <Input id="c-father" {...form.register("father_name")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-birth">تاریخ تولد</Label>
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
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="c-line">لاین مشتری</Label>
              <NativeSelect
                id="c-line"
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
              <Label htmlFor="c-referrer">معرف</Label>
              <Input id="c-referrer" {...form.register("referrer")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>شماره‌های تلفن</Label>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex flex-wrap items-start gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="مثلاً 09121118998"
                      dir="ltr"
                      {...form.register(`phones.${index}.phone`)}
                    />
                    {form.formState.errors.phones?.[index]?.phone ? (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.phones[index]?.phone?.message}
                      </p>
                    ) : null}
                  </div>
                  <Input
                    className="w-32"
                    placeholder="برچسب"
                    {...form.register(`phones.${index}.label`)}
                  />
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
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="c-address">آدرس</Label>
              <Textarea id="c-address" rows={2} {...form.register("address")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-notes">یادداشت</Label>
              <Textarea id="c-notes" rows={2} {...form.register("notes")} />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/customers")}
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
