"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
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
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="u-name">نام</Label>
            <Input id="u-name" {...form.register("name")} />
            {form.formState.errors.name ? (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="u-phone">شماره موبایل</Label>
              <Input id="u-phone" inputMode="numeric" {...form.register("phone")} />
              {form.formState.errors.phone ? (
                <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="u-role">نقش</Label>
              <NativeSelect id="u-role" {...form.register("role")}>
                {(roles ?? ["customer"]).map((role) => (
                  <option key={role} value={role}>
                    {roleLabel(role)}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="u-email">ایمیل (اختیاری)</Label>
            <Input id="u-email" type="email" dir="ltr" {...form.register("email")} />
            {form.formState.errors.email ? (
              <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
            ) : null}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/users")}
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
