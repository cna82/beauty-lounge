"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  UserRound,
  UserX,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states/error-state";
import { formatJalaliDateTime, formatJalaliShort, formatToman } from "@/lib/format";
import { toPersianDigits } from "@/lib/digits";
import { usePersonnelList } from "@/features/personnel/hooks";
import {
  useAdminAvailability,
  useAppointment,
  useAssignAppointmentOperator,
  useCancelAppointment,
  useCompleteAppointment,
  useMarkAppointmentNoShow,
  useRescheduleAppointment,
} from "../hooks";
import { personnelTypeForLineSlug } from "../schema";
import type { Appointment, AppointmentStatus } from "../types";

const STATUS_VARIANTS: Record<AppointmentStatus, "success" | "info" | "muted" | "destructive"> = {
  booked: "success",
  completed: "info",
  cancelled: "muted",
  no_show: "destructive",
};

export function AppointmentDetailView() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: appointment, isLoading, isError, refetch } = useAppointment(id);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "پنل مدیریت", href: "/admin" },
          { label: "نوبت‌دهی", href: "/admin/appointments" },
          { label: "جزئیات نوبت" },
        ]}
        title="جزئیات نوبت"
        description="اطلاعات کامل نوبت، تاریخچه تغییرات و عملیات مدیریتی"
        actions={
          <Link href="/admin/appointments" className={buttonVariants({ variant: "outline" })}>
            <ArrowRight className="size-4" />
            بازگشت به نوبت‌دهی
          </Link>
        }
      />

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 rounded-2xl" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        </div>
      ) : isError || !appointment || Number.isNaN(id) ? (
        <ErrorState
          title="نوبت مورد نظر یافت نشد"
          description="امکان دریافت اطلاعات این نوبت وجود ندارد."
          action={
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => refetch()}>
                تلاش دوباره
              </Button>
              <Link href="/admin/appointments" className={buttonVariants({ variant: "ghost" })}>
                بازگشت به فهرست
              </Link>
            </div>
          }
        />
      ) : (
        <AppointmentDetailContent
          key={`${appointment.id}-${appointment.updated_at ?? ""}-${appointment.status}-${appointment.appointment_date}-${appointment.start_time}-${appointment.operator_id ?? "none"}`}
          appointment={appointment}
        />
      )}
    </div>
  );
}

function AppointmentDetailContent({ appointment }: { appointment: Appointment }) {
  const { data: personnelData, isLoading: personnelLoading } = usePersonnelList({
    per_page: 100,
    sort_by: "name",
  });

  const cancel = useCancelAppointment();
  const reschedule = useRescheduleAppointment();
  const complete = useCompleteAppointment();
  const noShow = useMarkAppointmentNoShow();
  const assignOperator = useAssignAppointmentOperator();

  const [rescheduleDate, setRescheduleDate] = useState(appointment.appointment_date);
  const [rescheduleTime, setRescheduleTime] = useState(appointment.start_time);
  const [rescheduleOperatorId, setRescheduleOperatorId] = useState<number | null>(
    appointment.operator_id,
  );
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [operatorId, setOperatorId] = useState<number | null>(appointment.operator_id);
  const [cancelReason, setCancelReason] = useState("");
  const [confirmAction, setConfirmAction] = useState<"cancel" | "complete" | "no_show" | null>(
    null,
  );

  const mappedType = personnelTypeForLineSlug(appointment.service_line?.slug);
  const operators = (personnelData?.data ?? []).filter(
    (person) => mappedType !== null && person.type === mappedType,
  );
  const operatorOptions = operators.map((person) => ({
    value: person.id,
    label: person.full_name,
    description: person.phones?.[0]?.phone ?? person.national_id ?? undefined,
  }));

  const availability = useAdminAvailability(
    {
      service_line_id: appointment.service_line_id ?? 0,
      appointment_date: rescheduleDate,
      service_ids: appointment.service_ids,
      operator_id: rescheduleOperatorId,
      exclude_appointment_id: appointment.id,
    },
    {
      enabled:
        appointment.status === "booked" &&
        Boolean(rescheduleDate) &&
        appointment.service_ids.length > 0,
    },
  );

  const booked = appointment.status === "booked";
  const actionPending =
    cancel.isPending ||
    reschedule.isPending ||
    complete.isPending ||
    noShow.isPending ||
    assignOperator.isPending;

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-border/75 bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2 border-b border-border/60 bg-surface-1/70 px-5 py-3.5">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CalendarClock className="size-4 text-primary" aria-hidden="true" />
            {formatJalaliShort(appointment.appointment_date)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            <span className="tabular">
              {toPersianDigits(appointment.start_time)} تا {toPersianDigits(appointment.end_time)}
            </span>
          </span>
          <Badge variant={STATUS_VARIANTS[appointment.status] ?? "muted"}>
            {appointment.status_label ?? appointment.status}
          </Badge>
          <Badge variant="outline">
            {appointment.booking_source === "customer" ? "رزرو آنلاین" : "ثبت توسط پرسنل"}
          </Badge>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[0.6875rem] text-muted-foreground">مشتری</p>
            <p className="mt-1 font-medium">
              {appointment.customer?.full_name ?? "—"}
              {appointment.customer ? (
                <span className="block text-caption font-normal text-muted-foreground tabular">
                  پرونده {appointment.customer.file_number}
                </span>
              ) : null}
            </p>
          </div>
          <div>
            <p className="text-[0.6875rem] text-muted-foreground">خط خدمت</p>
            <p className="mt-1 font-medium">{appointment.service_line?.name ?? "—"}</p>
          </div>
          <div>
            <p className="text-[0.6875rem] text-muted-foreground">اپراتور</p>
            <p className="mt-1 font-medium">
              {appointment.operator?.full_name ?? (
                <span className="text-muted-foreground">تخصیص نیافته</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-[0.6875rem] text-muted-foreground">مبالغ</p>
            <p className="mt-1 font-medium tabular">
              کل {formatToman(appointment.total_amount)}
              <span className="block text-caption font-normal text-muted-foreground">
                قابل پرداخت {formatToman(appointment.payable_amount)}
              </span>
            </p>
          </div>
        </div>

        {appointment.services.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 border-t border-border/60 px-5 py-3.5">
            {appointment.services.map((service) => (
              <Badge key={service.id} variant="muted">
                {service.name} · {formatToman(service.price)}
              </Badge>
            ))}
          </div>
        ) : null}

        {appointment.cancel_reason ? (
          <p className="mx-5 mb-4 rounded-xl bg-destructive/5 px-3 py-2 text-caption text-destructive">
            دلیل لغو: {appointment.cancel_reason}
          </p>
        ) : null}

        {appointment.notes ? (
          <p className="mx-5 mb-4 rounded-xl bg-surface-2/65 px-3 py-2 text-caption leading-6 whitespace-pre-line text-muted-foreground">
            {appointment.notes}
          </p>
        ) : null}
      </section>

      {booked ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <section className="rounded-2xl border border-border/75 bg-card p-5 shadow-soft lg:col-span-2">
            <div className="mb-4 flex items-start gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CalendarClock className="size-[18px]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-subheading font-semibold">جابه‌جایی نوبت</h2>
                <p className="mt-0.5 text-caption text-muted-foreground">
                  تاریخ، ساعت یا اپراتور نوبت را با بررسی ظرفیت واقعی تغییر دهید.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="text-caption text-muted-foreground">تاریخ جدید</span>
                <JalaliDatePicker
                  value={rescheduleDate}
                  onChange={(next) => {
                    setRescheduleDate(next);
                    setRescheduleTime("");
                  }}
                  disabled={reschedule.isPending}
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-caption text-muted-foreground">اپراتور (اختیاری)</span>
                <SearchableSelect
                  options={operatorOptions}
                  value={rescheduleOperatorId}
                  onChange={(next) => {
                    setRescheduleOperatorId(next);
                    setRescheduleTime("");
                  }}
                  placeholder="انتخاب اپراتور"
                  loading={personnelLoading}
                  disabled={reschedule.isPending || !mappedType}
                  emptyMessage={
                    mappedType
                      ? "اپراتوری برای این خط موجود نیست."
                      : "برای این خط اپراتور تعریف نشده است."
                  }
                />
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <span className="text-caption text-muted-foreground">ساعت جدید</span>
              {!rescheduleDate ? (
                <p className="text-caption text-muted-foreground">تاریخ جدید را انتخاب کنید.</p>
              ) : availability.isLoading ? (
                <p className="flex items-center gap-2 text-caption text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  در حال دریافت زمان‌های آزاد...
                </p>
              ) : availability.data && !availability.data.available ? (
                <p className="rounded-xl border border-dashed border-border px-3.5 py-3 text-caption text-muted-foreground">
                  {availability.data.reason_label ?? "زمان آزادی موجود نیست."}
                </p>
              ) : (
                <div className="grid max-h-36 grid-cols-4 gap-2 overflow-y-auto pe-1 sm:grid-cols-6">
                  {(availability.data?.slots ?? []).map((slot) => {
                    const selected = rescheduleTime === slot.start_time;

                    return (
                      <button
                        key={slot.start_time}
                        type="button"
                        disabled={reschedule.isPending}
                        onClick={() => setRescheduleTime(slot.start_time)}
                        className={
                          selected
                            ? "flex h-9 items-center justify-center rounded-xl border border-primary bg-primary text-caption font-medium text-primary-foreground shadow-brand"
                            : "flex h-9 items-center justify-center rounded-xl border border-border bg-card text-caption transition-colors hover:border-primary/40 hover:bg-primary/[0.04]"
                        }
                      >
                        <span className="tabular">{toPersianDigits(slot.start_time)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-4">
              <Input
                value={rescheduleReason}
                onChange={(event) => setRescheduleReason(event.target.value)}
                placeholder="دلیل جابه‌جایی (اختیاری)"
                disabled={reschedule.isPending}
              />
            </div>

            <div className="mt-4 flex justify-end">
              <Button
                type="button"
                variant="brand"
                loading={reschedule.isPending}
                disabled={!rescheduleDate || !rescheduleTime || actionPending}
                onClick={() =>
                  reschedule.mutate({
                    id: appointment.id,
                    payload: {
                      appointment_date: rescheduleDate,
                      start_time: rescheduleTime,
                      operator_id: rescheduleOperatorId,
                      reason: rescheduleReason.trim() || null,
                    },
                  })
                }
              >
                ثبت جابه‌جایی
              </Button>
            </div>
          </section>

          <div className="space-y-4">
            <section className="rounded-2xl border border-border/75 bg-card p-5 shadow-soft">
              <div className="mb-3 flex items-center gap-2">
                <UserRound className="size-4 text-primary" aria-hidden="true" />
                <h2 className="text-subheading font-semibold">تخصیص اپراتور</h2>
              </div>
              <div className="space-y-2.5">
                <SearchableSelect
                  options={operatorOptions}
                  value={operatorId}
                  onChange={setOperatorId}
                  placeholder="انتخاب اپراتور (اختیاری)"
                  loading={personnelLoading}
                  disabled={assignOperator.isPending || !mappedType}
                  emptyMessage={
                    mappedType
                      ? "اپراتوری برای این خط موجود نیست."
                      : "برای این خط اپراتور تعریف نشده است."
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  loading={assignOperator.isPending}
                  disabled={actionPending || operatorId === appointment.operator_id}
                  onClick={() =>
                    assignOperator.mutate({
                      id: appointment.id,
                      operatorId: operatorId ?? null,
                    })
                  }
                >
                  ثبت اپراتور
                </Button>
              </div>
            </section>

            <section className="rounded-2xl border border-border/75 bg-card p-5 shadow-soft">
              <h2 className="mb-3 text-subheading font-semibold">عملیات نوبت</h2>
              <div className="space-y-2.5">
                <Input
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                  placeholder="دلیل لغو نوبت (اختیاری)"
                  disabled={actionPending}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={actionPending}
                    onClick={() => setConfirmAction("complete")}
                  >
                    <CheckCircle2 className="size-4" />
                    تکمیل
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={actionPending}
                    onClick={() => setConfirmAction("no_show")}
                  >
                    <UserX className="size-4" />
                    عدم حضور
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  disabled={actionPending}
                  onClick={() => setConfirmAction("cancel")}
                >
                  <XCircle className="size-4" />
                  لغو نوبت
                </Button>
              </div>
            </section>
          </div>
        </div>
      ) : null}

      <section className="rounded-2xl border border-border/75 bg-card p-5 shadow-soft">
        <div className="mb-4 flex items-center gap-2">
          <History className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-subheading font-semibold">تاریخچه تغییرات</h2>
        </div>
        {!appointment.history?.length ? (
          <p className="text-caption text-muted-foreground">تاریخچه‌ای ثبت نشده است.</p>
        ) : (
          <ol className="relative space-y-3 before:absolute before:start-[7px] before:top-2 before:bottom-2 before:w-px before:bg-border/70">
            {appointment.history.map((entry) => (
              <li key={entry.id} className="relative ps-7">
                <span
                  className="absolute start-0 top-1.5 flex size-[15px] items-center justify-center rounded-full border-2 border-card bg-primary/70"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-caption font-semibold">
                    {entry.action_label ?? entry.action}
                  </span>
                  <span className="text-[0.72rem] text-muted-foreground">
                    {entry.created_at ? formatJalaliDateTime(entry.created_at) : ""}
                  </span>
                </div>
                {entry.old_date || entry.new_date ? (
                  <p className="mt-1 text-caption text-muted-foreground">
                    {entry.old_date
                      ? `${formatJalaliShort(entry.old_date)} ${toPersianDigits(
                          entry.old_start_time ?? "",
                        )}`
                      : "—"}
                    {" ← "}
                    {entry.new_date
                      ? `${formatJalaliShort(entry.new_date)} ${toPersianDigits(
                          entry.new_start_time ?? "",
                        )}`
                      : "—"}
                  </p>
                ) : null}
                {entry.reason ? (
                  <p className="mt-1 text-caption text-muted-foreground">دلیل: {entry.reason}</p>
                ) : null}
                {entry.actor?.name ? (
                  <p className="mt-1 text-[0.72rem] text-muted-foreground">
                    توسط: {entry.actor.name}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>

      <ConfirmDialog
        open={confirmAction !== null}
        onOpenChange={(next) => {
          if (!next) setConfirmAction(null);
        }}
        title={
          confirmAction === "cancel"
            ? "لغو نوبت"
            : confirmAction === "complete"
              ? "تکمیل نوبت"
              : "ثبت عدم حضور"
        }
        description={
          confirmAction === "cancel"
            ? "این نوبت لغو می‌شود و ظرفیت آن آزاد خواهد شد."
            : confirmAction === "complete"
              ? "این نوبت به‌عنوان تکمیل‌شده ثبت می‌شود."
              : "این نوبت به‌عنوان عدم حضور مشتری ثبت می‌شود."
        }
        confirmLabel="تأیید"
        tone={confirmAction === "cancel" ? "destructive" : "default"}
        loading={actionPending}
        onConfirm={() => {
          if (!confirmAction) return;
          const onSuccess = () => setConfirmAction(null);

          if (confirmAction === "cancel") {
            cancel.mutate(
              { id: appointment.id, reason: cancelReason.trim() || null },
              { onSuccess },
            );
          } else if (confirmAction === "complete") {
            complete.mutate(appointment.id, { onSuccess });
          } else {
            noShow.mutate(appointment.id, { onSuccess });
          }
        }}
      />
    </div>
  );
}
