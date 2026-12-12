"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatJalaliDate, formatNumber, formatToman } from "@/lib/format";
import type { Granularity, TrendPoint } from "../types";

function labelFor(period: string, granularity: Granularity): string {
  const date = new Date(period);
  if (granularity === "monthly") {
    return formatJalaliDate(date, { month: "long", year: "numeric" });
  }
  if (granularity === "weekly") {
    return formatJalaliDate(date, { month: "short", day: "numeric" });
  }

  return formatJalaliDate(date, { day: "numeric", month: "short" });
}

type TooltipPayloadItem = { dataKey?: string | number; value?: number };

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  const revenue = Number(payload.find((item) => item.dataKey === "revenue")?.value ?? 0);
  const visits = Number(payload.find((item) => item.dataKey === "visits")?.value ?? 0);

  return (
    <div dir="rtl" className="rounded-lg border border-border bg-popover p-3 text-xs shadow-md">
      <div className="mb-2 font-medium">{label}</div>
      <div className="flex items-center justify-between gap-6">
        <span className="text-muted-foreground">درآمد</span>
        <span>{formatToman(revenue)}</span>
      </div>
      <div className="flex items-center justify-between gap-6">
        <span className="text-muted-foreground">خدمت انجام‌شده</span>
        <span>{formatNumber(visits)}</span>
      </div>
    </div>
  );
}

export function TrendChart({
  points,
  granularity,
}: {
  points: TrendPoint[];
  granularity: Granularity;
}) {
  const data = points.map((point) => ({
    ...point,
    label: labelFor(point.period, granularity),
  }));

  return (
    <div dir="ltr" className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            reversed
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="rev"
            orientation="right"
            tickFormatter={(value: number) => formatNumber(value)}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          <YAxis
            yAxisId="vis"
            orientation="left"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip content={<ChartTooltip />} />
          <Bar
            yAxisId="rev"
            dataKey="revenue"
            fill="var(--chart-1)"
            radius={[6, 6, 0, 0]}
            maxBarSize={38}
          />
          <Line
            yAxisId="vis"
            dataKey="visits"
            stroke="var(--gold)"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "var(--gold)" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendLegend() {
  return (
    <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
      <span className="flex items-center gap-2">
        <span className="inline-block size-3 rounded-sm" style={{ background: "var(--chart-1)" }} />
        درآمد
      </span>
      <span className="flex items-center gap-2">
        <span className="inline-block h-0.5 w-4 rounded" style={{ background: "var(--gold)" }} />
        خدمات انجام‌شده
      </span>
    </div>
  );
}
