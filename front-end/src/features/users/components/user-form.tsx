"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AtSign, ShieldCheck, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/native-select";
import { FormActions, FormField, FormSection } from "@/components/form/form-layout";
import { useCreateUser, useRoles, useUpdateUser } from "../hooks";
import { userSchema, type UserFormValues } from "../schema";
import { roleLabel, type User } from "../types";

export function UserForm({ user }: { user?: User | null }) {
  const router = useRouter();
  const isEdit = Boolean(user);
  const { data: roles } = useRoles();
  const create = useCreateUser();
  const update = useUpdateUser();

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user?.name ?? "",
      phone: user?.phone ?? "",
      email: user?.email ?? "",
      role: (user?.roles[0] as UserFormValues["role"]) ?? "customer",
    },
  });

  const submitting = create.isPending || update.isPending;
  const errors = form.formState.errors;

  function onSubmit(values: UserFormValues) {
    const payload = {
      name: values.name,
      phone: values.phone,
      email: values.email ? values.email : null,
      role: values.role,
    };

    const goBack = () => router.push("/admin/users");
    if (isEdit && user) {
      update.mutate({ id: user.id, payload }, { onSuccess: goBack });
    } else {
      create.mutate(payload, { onSuccess: goBack });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormSection
        title="اطلاعات کاربر"
        description="نام، شمارهٔ موبایل و نقش دسترسی کاربر"
        icon={UserRound}
      >
        <FormField label="نام" htmlFor="u-name" required error={errors.name?.message} full>
          <Input id="u-name" {...form.register("name")} />
        </FormField>
        <FormField
          label="شماره موبایل"
          htmlFor="u-phone"
          required
          error={errors.phone?.message}
          hint="با این شماره وارد می‌شود."
        >
          <Input id="u-phone" inputMode="numeric" dir="ltr" {...form.register("phone")} />
        </FormField>
        <FormField label="نقش" required error={errors.role?.message}>
          <NativeSelect aria-label="نقش" {...form.register("role")}>
            {(roles ?? ["customer"]).map((role) => (
              <option key={role} value={role}>
                {roleLabel(role)}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField label="ایمیل (اختیاری)" htmlFor="u-email" error={errors.email?.message} full>
          <div className="relative">
            <AtSign
              className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="u-email"
              type="email"
              dir="ltr"
              className="ps-9"
              {...form.register("email")}
            />
          </div>
        </FormField>
      </FormSection>

      <FormActions
        onCancel={() => router.push("/admin/users")}
        submitting={submitting}
        extra={
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            انتساب نقش فقط توسط مدیر انجام می‌شود.
          </span>
        }
      />
    </form>
  );
}
