"use client";

import { CalendarDays, Clock, History, RotateCw, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatJalaliShort, formatToman } from "@/lib/format";
import { toPersianDigits } from "@/lib/digits";
import { useAppointments } from "../hooks";
import type { AppointmentStatus } from "../types";

const STATUS_VARIANTS: Record<AppointmentStatus, "success" | "info" | "muted" | "destructive"> = {
  booked: "success",
  completed: "info",
  cancelled: "muted",
  no_show: "destructive",
};

/**
 * List of a customer's appointments with services, operator, time, status,
 * amounts and the deposit decision (applied to that appointment vs. kept).
 */
export function AppointmentHistory({ customerId }: { customerId: number }) {
  const { data, isLoading, isError, refetch } = useAppointments({
    customer_id: customerId,
    per_page: 100,
  });

  const appointments = data?.data ?? [];

  return (
    <div className="col-span-full space-y-2.5 rounded-xl border border-border/70 bg-surface-2/25 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <History className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-sm font-semibold">تاریخچه نوبت‌ها</h3>
          <p className="mt-0.5 text-[0.75rem] text-muted-foreground">
            همه نوبت‌های این مشتری به همراه خدمات، وضعیت و بیعانه
          </p>
        </div>
        {!isLoading && !isError ? (
          <Badge variant="muted">{appointments.length.toLocaleString("fa-IR")} نوبت</Badge>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-24 rounded-lg" />
          <Skeleton className="h-24 rounded-lg" />
        </div>
      ) : isError ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-caption">
          <span className="text-destructive">دریافت تاریخچه نوبت‌ها ناموفق بود.</span>
          <Button type="button" variant="outline" size="xs" onClick={() => refetch()}>
            <RotateCw className="size-3.5" />
            تلاش مجدد
          </Button>
        </div>
      ) : appointments.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-card/40 px-3 py-5 text-center text-caption text-muted-foreground">
          هنوز نوبتی برای این مشتری ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-2">
          {appointments.map((appointment) => {
            const hasStoredDeposit =
              !appointment.apply_deposit &&
              appointment.deposit_amount > 0 &&
              !appointment.deposit_consumed_by_id;

            return (
              <article
                key={appointment.id}
                className="rounded-lg border border-border/60 bg-card/75 p-3"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                    <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
                    <span className="tabular">
                      {formatJalaliShort(appointment.appointment_date)}
                    </span>
                  </span>
                  {appointment.start_time ? (
                    <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
                      <Clock className="size-3.5" aria-hidden="true" />
                      <span className="tabular">
                        {toPersianDigits(appointment.start_time)}
                        {appointment.end_time ? ` تا ${toPersianDigits(appointment.end_time)}` : ""}
                      </span>
                    </span>
                  ) : null}
                  {appointment.operator ? (
                    <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
                      <UserRound className="size-3.5" aria-hidden="true" />
                      اپراتور: {appointment.operator.full_name}
                    </span>
                  ) : null}
                  <Badge variant={STATUS_VARIANTS[appointment.status] ?? "muted"}>
                    {appointment.status_label ?? appointment.status}
                  </Badge>
                  {appointment.apply_deposit && appointment.deposit_amount > 0 ? (
                    <Badge variant="success">بیعانه مصرف‌شده برای این نوبت</Badge>
                  ) : appointment.deposit_consumed_by_id ? (
                    <Badge variant="muted">بیعانه در نوبت دیگری مصرف شده</Badge>
                  ) : hasStoredDeposit ? (
                    <Badge variant="gold">بیعانه ذخیره‌شده برای نوبت بعدی</Badge>
                  ) : null}
                </div>

                {appointment.services.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {appointment.services.map((service) => (
                      <Badge key={service.id} variant="muted">
                        {service.name}
                      </Badge>
                    ))}
                  </div>
                ) : null}

                <div className="mt-2.5 grid gap-1.5 text-[0.75rem] sm:grid-cols-3">
                  <span>
                    مبلغ کل: <b className="tabular">{formatToman(appointment.total_amount)}</b>
                  </span>
                  <span>
                    بیعانه:{" "}
                    <b className="tabular">
                      {appointment.deposit_amount > 0
                        ? formatToman(appointment.deposit_amount)
                        : "—"}
                    </b>
                    {appointment.deposit_date ? (
                      <span className="text-muted-foreground">
                        {" "}
                        ({formatJalaliShort(appointment.deposit_date)})
                      </span>
                    ) : null}
                  </span>
                  <span>
                    قابل پرداخت:{" "}
                    <b className="tabular">{formatToman(appointment.payable_amount)}</b>
                  </span>
                </div>

                {appointment.cancel_reason ? (
                  <p className="mt-2 rounded-md bg-destructive/5 px-2.5 py-1.5 text-[0.75rem] text-destructive">
                    دلیل لغو: {appointment.cancel_reason}
                  </p>
                ) : null}

                {appointment.notes ? (
                  <p className="mt-2 rounded-md bg-surface-2/55 px-2.5 py-1.5 text-[0.75rem] leading-5 whitespace-pre-line text-muted-foreground">
                    {appointment.notes}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
