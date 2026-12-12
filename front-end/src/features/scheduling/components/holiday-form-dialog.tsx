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
import { NativeSelect } from "@/components/native-select";
import { Switch } from "@/components/ui/switch";
import { TimeField } from "@/components/time-field";
import { useCreateHoliday } from "../hooks";
import type { Expert } from "../types";

export function HolidayFormDialog({
  open,
  onOpenChange,
  experts,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  experts: Expert[];
}) {
  const create = useCreateHoliday();

  const [expertId, setExpertId] = useState<string>("");
  const [date, setDate] = useState("");
  const [isFullDay, setIsFullDay] = useState(true);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("13:00");
  const [title, setTitle] = useState("");

  function onSubmit() {
    if (!date) return;

    create.mutate(
      {
        expert_id: expertId ? Number(expertId) : null,
        date,
        is_full_day: isFullDay,
        start_time: isFullDay ? null : startTime,
        end_time: isFullDay ? null : endTime,
        title: title || null,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>افزودن تعطیلی</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="holiday-expert">کارشناس (خالی = تعطیلی کل کلینیک)</Label>
            <NativeSelect
              id="holiday-expert"
              value={expertId}
              onChange={(event) => setExpertId(event.target.value)}
            >
              <option value="">تعطیلی کل کلینیک</option>
              {experts.map((expert) => (
                <option key={expert.id} value={expert.id}>
                  {expert.name ?? expert.phone}
                </option>
              ))}
            </NativeSelect>
          </div>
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
          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <Label htmlFor="holiday-fullday">تعطیلی تمام‌روز</Label>
            <Switch
              id="holiday-fullday"
              checked={isFullDay}
              onCheckedChange={(checked: boolean) => setIsFullDay(checked)}
            />
          </div>
          {!isFullDay ? (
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
          ) : null}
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
