"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarPlus, UserRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { FormField, FormActions } from "@/components/form/form-layout";
import { PageHeader } from "@/components/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCustomers } from "@/features/customers/hooks";
import { useServiceLines } from "@/features/services/hooks";
import { AppointmentFields } from "./appointment-fields";
import { useCreateAppointment } from "../hooks";
import {
  buildAppointmentPayload,
  emptyAppointmentValues,
  validateAppointmentForm,
  type AppointmentErrors,
  type AppointmentFormValues,
} from "../schema";

export function NewAppointmentView() {
  const router = useRouter();
  const { data: lines, isLoading: linesLoading } = useServiceLines();
  const create = useCreateAppointment();

  const [customerQuery, setCustomerQuery] = useState("");
  const debouncedQuery = useDebouncedValue(customerQuery, 300);
  const {
    data: customersData,
    isLoading: customersLoading,
    isFetching: customersFetching,
  } = useCustomers({
    search: debouncedQuery || undefined,
    per_page: 25,
  });

  const [customerId, setCustomerId] = useState<number | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<{
    value: number;
    label: string;
    description: string;
  } | null>(null);
  const [values, setValues] = useState<AppointmentFormValues>(emptyAppointmentValues);
  const [errors, setErrors] = useState<AppointmentErrors>({});
  const [customerError, setCustomerError] = useState<string | undefined>();

  const activeLines = (lines ?? []).filter((line) => line.is_active);

  const customerOptions = [
    ...(selectedCustomer &&
    !(customersData?.data ?? []).some((customer) => customer.id === selectedCustomer.value)
      ? [selectedCustomer]
      : []),
    ...(customersData?.data ?? []).map((customer) => ({
      value: customer.id,
      label: customer.full_name,
      description: `پرونده ${customer.file_number}${
        customer.phones[0]?.phone ? ` · ${customer.phones[0].phone}` : ""
      }`,
    })),
  ];

  function handleChange(patch: Partial<AppointmentFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(patch) as (keyof AppointmentFormValues)[]) {
        delete next[key];
      }

      return next;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!customerId) {
      setCustomerError("مشتری را برای این نوبت انتخاب کنید.");
      return;
    }

    const nextErrors = validateAppointmentForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    create.mutate(buildAppointmentPayload(values, { customerId }), {
      onSuccess: (appointment) => {
        router.push(`/admin/appointments/${appointment.id}`);
      },
    });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "نوبت‌دهی", href: "/admin/appointments" },
          { label: "نوبت جدید" },
        ]}
        title="نوبت جدید"
        description="مشتری را انتخاب کنید و نوبت را با خدمات، اپراتور و زمان آزاد ثبت نمایید."
        actions={
          <Link href="/admin/appointments" className={buttonVariants({ variant: "outline" })}>
            بازگشت به نوبت‌دهی
          </Link>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <section className="overflow-visible rounded-2xl border border-border/75 bg-card shadow-soft">
          <div className="flex items-start gap-3 border-b border-border/65 px-5 py-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarPlus className="size-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-subheading font-semibold">اطلاعات نوبت</h2>
              <p className="mt-0.5 text-caption text-muted-foreground">
                مشتری، خط خدمت، خدمات، اپراتور، تاریخ و ساعت نوبت را مشخص کنید.
              </p>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <FormField
              label="مشتری"
              htmlFor="new-appt-customer"
              required
              error={customerError}
              hint="نام، شماره پرونده یا شماره تماس مشتری را جست‌وجو کنید."
            >
              <SearchableSelect
                id="new-appt-customer"
                options={customerOptions}
                value={customerId}
                onChange={(next) => {
                  setCustomerId(next);
                  setCustomerError(undefined);
                  const option = customerOptions.find((item) => item.value === next);
                  setSelectedCustomer(option ?? null);
                }}
                onQueryChange={setCustomerQuery}
                placeholder="انتخاب مشتری"
                searchPlaceholder="جست‌وجوی مشتری..."
                loading={customersLoading || customersFetching}
                invalid={Boolean(customerError)}
                emptyMessage={customersLoading ? "در حال بارگذاری..." : "مشتری‌ای یافت نشد."}
              />
            </FormField>

            <div className="flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/[0.035] px-3.5 py-2.5 text-caption text-muted-foreground">
              <UserRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
              نوبت ثبت‌شده در پنل به‌عنوان ثبت پرسنل ذخیره می‌شود و امکان تخصیص اپراتور و جابه‌جایی
              بعدی وجود دارد.
            </div>

            <AppointmentFields
              values={values}
              onChange={handleChange}
              errors={errors}
              lines={activeLines}
              linesLoading={linesLoading}
              disabled={create.isPending}
              idPrefix="admin-new-appt"
            />
          </div>
        </section>

        <FormActions
          onCancel={() => router.push("/admin/appointments")}
          submitLabel="ثبت نوبت"
          submitting={create.isPending}
          extra={
            <span className="flex items-center gap-1.5">
              <CalendarPlus className="size-3.5" aria-hidden="true" />
              پس از ثبت، صفحه جزئیات نوبت نمایش داده می‌شود.
            </span>
          }
        />
      </form>
    </div>
  );
}
