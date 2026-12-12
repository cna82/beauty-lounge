"use client";

import { useState } from "react";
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
          <DialogTitle>{isBlocked ? "افزودن زمان مسدود" : "افزودن تعطیلی"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="holiday-date">تاریخ</Label>
              <Input
                id="holiday-date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="holiday-title">عنوان (اختیاری)</Label>
              <Input
                id="holiday-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
          </div>
          {isBlocked ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>از ساعت</Label>
                <TimeField value={startTime} onChange={setStartTime} />
              </div>
              <div className="space-y-2">
                <Label>تا ساعت</Label>
                <TimeField value={endTime} onChange={setEndTime} />
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              تعطیلی تمام‌روز است و کل نوبت‌دهی آن روز قفل می‌شود.
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={create.isPending}
            >
              انصراف
            </Button>
            <Button type="button" onClick={onSubmit} disabled={create.isPending || !date}>
              {create.isPending ? "در حال ذخیره…" : "ذخیره"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
