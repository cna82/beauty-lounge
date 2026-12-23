"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactNumber, formatJalaliDate, formatNumber, formatToman } from "@/lib/format";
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
  const materialCost = Number(payload.find((item) => item.dataKey === "material_cost")?.value ?? 0);
  const visits = Number(payload.find((item) => item.dataKey === "visits")?.value ?? 0);

  return (
    <div className="min-w-48 rounded-xl border border-border/80 bg-popover/95 p-3 text-xs shadow-floating backdrop-blur-md">
      <div className="mb-2 font-medium text-foreground">{label}</div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-sm bg-chart-1" aria-hidden="true" />
            درآمد
          </span>
          <span className="font-medium tabular">{formatToman(revenue)}</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-sm bg-chart-3" aria-hidden="true" />
            هزینهٔ مصرفی
          </span>
          <span className="font-medium tabular">{formatToman(materialCost)}</span>
        </div>
        <div className="flex items-center justify-between gap-6 border-t border-border/60 pt-1.5">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-sm bg-success" aria-hidden="true" />
            سود
          </span>
          <span className="font-medium tabular">{formatToman(revenue - materialCost)}</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-sm bg-gold" aria-hidden="true" />
            خدمات
          </span>
          <span className="font-medium tabular">{formatNumber(visits)}</span>
        </div>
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
          <defs>
            <linearGradient id="trend-bar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.95} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.5} />
            </linearGradient>
            <linearGradient id="trend-line-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            reversed
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis
            yAxisId="rev"
            orientation="right"
            tickFormatter={(value: number) => formatCompactNumber(value)}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={76}
          />
          <YAxis
            yAxisId="vis"
            orientation="left"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ fill: "var(--accent)", fillOpacity: 0.5, radius: 8 }}
          />
          <Bar
            yAxisId="rev"
            dataKey="revenue"
            fill="url(#trend-bar)"
            radius={[6, 6, 2, 2]}
            maxBarSize={26}
          />
          <Bar
            yAxisId="rev"
            dataKey="material_cost"
            fill="var(--chart-3)"
            fillOpacity={0.8}
            radius={[6, 6, 2, 2]}
            maxBarSize={26}
          />
          <Area
            yAxisId="vis"
            dataKey="visits"
            type="monotone"
            stroke="var(--gold)"
            strokeWidth={2.5}
            fill="url(#trend-line-area)"
            dot={{ r: 3, fill: "var(--card)", stroke: "var(--gold)", strokeWidth: 2 }}
            activeDot={{ r: 5, fill: "var(--gold)", stroke: "var(--card)", strokeWidth: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
