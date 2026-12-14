"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertIcon } from "@/components/ui/alert";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { FormField } from "@/components/form/form-layout";
import { TimeField } from "@/components/time-field";
import { useCreateHoliday } from "../hooks";
import type { ScheduleKind } from "../types";

export function HolidayFormDialog({
  open,
  onOpenChange,
  kind,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: ScheduleKind;
}) {
  const create = useCreateHoliday(kind);

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("13:00");
  const [title, setTitle] = useState("");

  const isBlocked = kind === "blocked";

  function onSubmit() {
    if (!date) return;

    create.mutate(
      {
        date,
        kind,
        is_full_day: !isBlocked,
        start_time: isBlocked ? startTime : null,
        end_time: isBlocked ? endTime : null,
        title: title || null,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="size-4 text-primary" aria-hidden="true" />
            {isBlocked ? "افزودن زمان مسدود" : "افزودن تعطیلی"}
          </DialogTitle>
          <DialogDescription>
            {isBlocked
              ? "برای یک بازهٔ مشخص در یک روز، نوبت‌دهی را قفل کنید."
              : "تعطیلی تمام‌روز است و کل نوبت‌دهی آن روز قفل می‌شود."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="تاریخ" required>
              <JalaliDatePicker value={date} onChange={setDate} />
            </FormField>
            <FormField label="عنوان (اختیاری)" htmlFor="holiday-title">
              <Input
                id="holiday-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="مثلاً تعطیل رسمی"
              />
            </FormField>
          </div>

          {isBlocked ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="از ساعت">
                <TimeField value={startTime} onChange={setStartTime} />
              </FormField>
              <FormField label="تا ساعت">
                <TimeField value={endTime} onChange={setEndTime} />
              </FormField>
            </div>
          ) : (
            <Alert variant="warning">
              <AlertIcon>
                <CalendarPlus className="size-4" />
              </AlertIcon>
              <AlertDescription>
                تعطیلی تمام‌روز است و کل نوبت‌دهی آن روز قفل می‌شود.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={create.isPending}
          >
            انصراف
          </Button>
          <Button
            type="button"
            variant="brand"
            onClick={onSubmit}
            loading={create.isPending}
            disabled={!date}
          >
            ذخیره
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
