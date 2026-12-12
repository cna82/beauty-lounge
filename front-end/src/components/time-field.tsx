"use client";

import { cn } from "@/lib/utils";
import { NativeSelect } from "@/components/native-select";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = ["00", "15", "30", "45"];

/** 24-hour time picker using the Persian app locale (avoids AM/PM from native inputs). */
export function TimeField({
  value,
  onChange,
  disabled,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [hourRaw, minuteRaw] = (value || "00:00").split(":");
  const hour = HOURS.includes(hourRaw) ? hourRaw : "00";
  const minute = MINUTES.includes(minuteRaw) ? minuteRaw : "00";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <NativeSelect
        aria-label="ساعت"
        className="w-16"
        value={hour}
        disabled={disabled}
        onChange={(event) => onChange(`${event.target.value}:${minute}`)}
      >
        {HOURS.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </NativeSelect>
      <span className="text-muted-foreground">:</span>
      <NativeSelect
        aria-label="دقیقه"
        className="w-16"
        value={minute}
        disabled={disabled}
        onChange={(event) => onChange(`${hour}:${event.target.value}`)}
      >
        {MINUTES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
