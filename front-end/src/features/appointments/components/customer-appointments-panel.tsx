"use client";

import { useMemo, useState } from "react";
import {
  CalendarClock,
  CalendarDays,
  Clock,
  History,
  Loader2,
  Plus,
  UserRound,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { NativeSelect } from "@/components/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { formatDuration, formatJalaliShort, formatToman } from "@/lib/format";
import { toPersianDigits } from "@/lib/digits";
import {
  useCancelCustomerAppointment,
  useCreateCustomerAppointment,
  useCustomerAppointments,
  useCustomerAvailability,
  usePublicServices,
  useRescheduleCustomerAppointment,
} from "../hooks";
import type { Appointment, AppointmentStatus, PublicService } from "../types";

const STATUS_VARIANTS: Record<AppointmentStatus, "success" | "info" | "muted" | "destructive"> = {
  booked: "success",
  completed: "info",
  cancelled: "muted",
  no_show: "destructive",
};

function CustomerRescheduleForm({
  appointment,
  onClose,
}: {
  appointment: Appointment;
  onClose: () => void;
}) {
  const [date, setDate] = useState(appointment.appointment_date);
  const [time, setTime] = useState("");
  const reschedule = useRescheduleCustomerAppointment();

  const availability = useCustomerAvailability(
    {
      service_line_id: appointment.service_line_id ?? 0,
      appointment_date: date,
      service_ids: appointment.service_ids,
    },
    { enabled: Boolean(date) && appointment.service_ids.length > 0 },
  );

  return (
    <div className="space-y-3 border-t border-border/60 pt-4">
      <div>
        <h3 className="text-caption font-semibold">جابه‌جایی نوبت</h3>
        <p className="mt-0.5 text-[0.75rem] text-muted-foreground">
          تاریخ و ساعت جدید را انتخاب کنید. جابه‌جایی تا قبل از مهلت مجاز امکان‌پذیر است.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <span className="text-caption text-muted-foreground">تاریخ جدید</span>
          <JalaliDatePicker
            value={date}
            onChange={(next) => {
              setDate(next);
              setTime("");
            }}
            disabled={reschedule.isPending}
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-caption text-muted-foreground">ساعت جدید</span>
          {!date ? (
            <p className="text-caption text-muted-foreground">تاریخ جدید را انتخاب کنید.</p>
          ) : availability.isLoading ? (
            <p className="flex items-center gap-2 text-caption text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              در حال دریافت زمان‌های آزاد...
            </p>
          ) : availability.data && !availability.data.available ? (
            <p className="text-caption text-muted-foreground">
              {availability.data.reason_label ?? "زمان آزادی موجود نیست."}
            </p>
          ) : (
            <div className="grid max-h-36 grid-cols-4 gap-2 overflow-y-auto pe-1">
              {(availability.data?.slots ?? []).map((slot) => {
                const selected = time === slot.start_time;

                return (
                  <button
                    key={slot.start_time}
                    type="button"
                    disabled={reschedule.isPending}
                    onClick={() => setTime(slot.start_time)}
                    className={
                      selected
                        ? "flex h-9 items-center justify-center rounded-xl border border-primary bg-primary text-caption font-medium text-primary-foreground"
                        : "flex h-9 items-center justify-center rounded-xl border border-border bg-card text-caption transition-colors hover:border-primary/40"
                    }
                  >
                    <span className="tabular">{toPersianDigits(slot.start_time)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={reschedule.isPending}
          onClick={onClose}
        >
          انصراف
        </Button>
        <Button
          type="button"
          variant="brand"
          size="sm"
          loading={reschedule.isPending}
          disabled={!date || !time}
          onClick={() =>
            reschedule.mutate(
              {
                id: appointment.id,
                payload: { appointment_date: date, start_time: time },
              },
              { onSuccess: onClose },
            )
          }
        >
          ثبت جابه‌جایی
        </Button>
      </div>
    </div>
  );
}

export function CustomerAppointmentsPanel() {
  const {
    data: servicesData,
    isLoading: servicesLoading,
    isError: servicesError,
  } = usePublicServices();
  const {
    data: appointmentsData,
    isLoading: appointmentsLoading,
    isError: appointmentsError,
  } = useCustomerAppointments({ per_page: 50 });

  const create = useCreateCustomerAppointment();
  const cancel = useCancelCustomerAppointment();

  const [lineId, setLineId] = useState(0);
  const [serviceIds, setServiceIds] = useState<number[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState<Appointment | null>(null);

  const lineGroups = useMemo(() => {
    const groups = new Map<number, { id: number; title: string; services: PublicService[] }>();

    for (const service of servicesData ?? []) {
      const existing = groups.get(service.service_line.id);
      if (existing) {
        existing.services.push(service);
      } else {
        groups.set(service.service_line.id, {
          id: service.service_line.id,
          title: service.service_line.title,
          services: [service],
        });
      }
    }

    return Array.from(groups.values());
  }, [servicesData]);

  const selectedLine = lineGroups.find((group) => group.id === lineId) ?? null;
  const selectedServices = (selectedLine?.services ?? []).filter((service) =>
    serviceIds.includes(service.id),
  );
  const total = selectedServices.reduce((sum, service) => sum + service.price, 0);
  const duration = selectedServices.reduce((sum, service) => sum + service.duration_minutes, 0);

  const availability = useCustomerAvailability(
    {
      service_line_id: lineId,
      appointment_date: date,
      service_ids: serviceIds,
    },
    { enabled: lineId > 0 && date !== "" && serviceIds.length > 0 },
  );

  function toggleService(serviceId: number, checked: boolean) {
    setServiceIds((current) =>
      checked
        ? current.includes(serviceId)
          ? current
          : [...current, serviceId]
        : current.filter((id) => id !== serviceId),
    );
    setTime("");
    setFormError(null);
  }

  function handleBook() {
    if (!lineId || serviceIds.length === 0) {
      setFormError("خط خدمت و حداقل یک خدمت را انتخاب کنید.");
      return;
    }
    if (!date || !time) {
      setFormError("تاریخ و ساعت نوبت را انتخاب کنید.");
      return;
    }

    setFormError(null);
    create.mutate(
      {
        service_line_id: lineId,
        service_ids: serviceIds,
        appointment_date: date,
        start_time: time,
        notes: notes.trim() || null,
      },
      {
        onSuccess: () => {
          setServiceIds([]);
          setDate("");
          setTime("");
          setNotes("");
        },
      },
    );
  }

  const appointments = appointmentsData?.data ?? [];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-soft sm:p-5">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Plus className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-base font-semibold">رزرو نوبت جدید</h2>
            <p className="mt-1 text-caption text-muted-foreground">
              خدمت، تاریخ و ساعت آزاد را انتخاب کنید. اپراتور توسط کلینیک به نوبت شما اختصاص
              می‌یابد.
            </p>
          </div>
        </div>

        {servicesLoading ? (
          <Skeleton className="h-28 rounded-xl" />
        ) : servicesError ? (
          <p className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-3 text-caption text-destructive">
            دریافت فهرست خدمات ناموفق بود.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="customer-line" className="text-caption text-muted-foreground">
                خط خدمت
              </label>
              <NativeSelect
                id="customer-line"
                value={lineId}
                onChange={(event) => {
                  setLineId(Number(event.target.value));
                  setServiceIds([]);
                  setTime("");
                  setFormError(null);
                }}
              >
                <option value={0}>انتخاب خط خدمت</option>
                {lineGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.title}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="customer-date" className="text-caption text-muted-foreground">
                تاریخ نوبت
              </label>
              <JalaliDatePicker
                id="customer-date"
                value={date}
                onChange={(next) => {
                  setDate(next);
                  setTime("");
                  setFormError(null);
                }}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <span className="text-caption text-muted-foreground">خدمات</span>
              {!selectedLine ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-3 text-caption text-muted-foreground">
                  ابتدا خط خدمت را انتخاب کنید.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {selectedLine.services.map((service) => {
                    const checked = serviceIds.includes(service.id);

                    return (
                      <label
                        key={service.id}
                        className={
                          checked
                            ? "flex cursor-pointer items-start gap-2.5 rounded-xl border border-primary bg-primary/5 p-3 text-caption"
                            : "flex cursor-pointer items-start gap-2.5 rounded-xl border border-border p-3 text-caption transition-colors hover:border-primary/35"
                        }
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]"
                          checked={checked}
                          onChange={(event) => toggleService(service.id, event.target.checked)}
                        />
                        <span className="flex flex-col gap-0.5">
                          <span className="font-medium">{service.title}</span>
                          <span className="text-muted-foreground">
                            {formatDuration(service.duration_minutes)} ·{" "}
                            {formatToman(service.price)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <span className="text-caption text-muted-foreground">ساعت نوبت</span>
              {!lineId || !date || serviceIds.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-3 text-caption text-muted-foreground">
                  برای مشاهده ساعت‌های آزاد، خط خدمت، خدمات و تاریخ را انتخاب کنید.
                </p>
              ) : availability.isLoading ? (
                <p className="flex items-center gap-2 text-caption text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  در حال دریافت ساعت‌های آزاد...
                </p>
              ) : availability.data && !availability.data.available ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-3 text-caption text-muted-foreground">
                  {availability.data.reason_label ?? "زمان آزادی موجود نیست."}
                </p>
              ) : (
                <div className="grid max-h-40 grid-cols-4 gap-2 overflow-y-auto pe-1 sm:grid-cols-6">
                  {(availability.data?.slots ?? []).map((slot) => {
                    const selected = time === slot.start_time;

                    return (
                      <button
                        key={slot.start_time}
                        type="button"
                        onClick={() => {
                          setTime(slot.start_time);
                          setFormError(null);
                        }}
                        className={
                          selected
                            ? "flex h-9 items-center justify-center rounded-lg border border-primary bg-primary text-caption font-medium text-primary-foreground"
                            : "flex h-9 items-center justify-center rounded-lg border border-border bg-card text-caption transition-colors hover:border-primary/40"
                        }
                      >
                        <span className="tabular">{toPersianDigits(slot.start_time)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="customer-notes" className="text-caption text-muted-foreground">
                توضیحات (اختیاری)
              </label>
              <Textarea
                id="customer-notes"
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="هر توضیح لازم برای نوبت"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption">
                <span>
                  مجموع: <b className="tabular">{formatToman(total)}</b>
                </span>
                {selectedServices.length > 0 ? (
                  <span className="text-muted-foreground">مدت: {formatDuration(duration)}</span>
                ) : null}
              </div>
              <Button type="button" variant="brand" loading={create.isPending} onClick={handleBook}>
                <CalendarClock className="size-4" />
                ثبت نوبت
              </Button>
            </div>

            {formError ? (
              <p className="text-caption font-medium text-destructive sm:col-span-2" role="alert">
                {formError}
              </p>
            ) : null}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="size-4 text-primary" aria-hidden="true" />
          <h2 className="font-heading text-base font-semibold">نوبت‌های من</h2>
        </div>

        {appointmentsLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        ) : appointmentsError ? (
          <p className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-3 text-caption text-destructive">
            دریافت نوبت‌های شما ناموفق بود.
          </p>
        ) : appointments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card/40 px-4 py-8 text-center text-caption text-muted-foreground">
            هنوز نوبتی ثبت نکرده‌اید.
          </p>
        ) : (
          <div className="space-y-2.5">
            {appointments.map((appointment) => (
              <article
                key={appointment.id}
                className="rounded-xl border border-border/70 bg-card p-4 shadow-soft"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                    {formatJalaliShort(appointment.appointment_date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden="true" />
                    <span className="tabular">
                      {toPersianDigits(appointment.start_time)} تا{" "}
                      {toPersianDigits(appointment.end_time)}
                    </span>
                  </span>
                  <Badge variant={STATUS_VARIANTS[appointment.status] ?? "muted"}>
                    {appointment.status_label ?? appointment.status}
                  </Badge>
                  {appointment.operator ? (
                    <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
                      <UserRound className="size-3.5" aria-hidden="true" />
                      {appointment.operator.full_name}
                    </span>
                  ) : appointment.status === "booked" ? (
                    <Badge variant="warning">در انتظار تخصیص اپراتور</Badge>
                  ) : null}
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {appointment.services.map((service) => (
                    <Badge key={service.id} variant="muted">
                      {service.name}
                    </Badge>
                  ))}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 text-caption">
                  <span>
                    مبلغ کل: <b className="tabular">{formatToman(appointment.total_amount)}</b>
                  </span>
                  {appointment.status === "booked" ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant={rescheduling?.id === appointment.id ? "secondary" : "outline"}
                        size="sm"
                        onClick={() =>
                          setRescheduling(rescheduling?.id === appointment.id ? null : appointment)
                        }
                      >
                        جابه‌جایی
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => setCancelling(appointment)}
                      >
                        <XCircle className="size-4" />
                        لغو نوبت
                      </Button>
                    </div>
                  ) : null}
                </div>

                {appointment.cancel_reason ? (
                  <p className="mt-2 text-caption text-destructive">
                    دلیل لغو: {appointment.cancel_reason}
                  </p>
                ) : null}

                {rescheduling?.id === appointment.id ? (
                  <CustomerRescheduleForm
                    appointment={appointment}
                    onClose={() => setRescheduling(null)}
                  />
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={cancelling !== null}
        onOpenChange={(next) => {
          if (!next) setCancelling(null);
        }}
        title="لغو نوبت"
        description="آیا از لغو این نوبت مطمئن هستید؟ ظرفیت آزادشده برای دیگران قابل رزرو خواهد بود."
        confirmLabel="لغو نوبت"
        tone="destructive"
        loading={cancel.isPending}
        onConfirm={() => {
          if (!cancelling) return;
          cancel.mutate({ id: cancelling.id }, { onSuccess: () => setCancelling(null) });
        }}
      />
    </div>
  );
}
