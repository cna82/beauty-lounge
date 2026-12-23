"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactNumber, formatNumber, formatToman } from "@/lib/format";
import type { ExpertReport } from "../types";

type TooltipPayloadItem = { payload?: ExpertReport };

function ChartTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="min-w-44 rounded-xl border border-border/80 bg-popover/95 p-3 text-xs shadow-floating backdrop-blur-md">
      <div className="mb-2 font-medium text-foreground">{row.name}</div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground">درآمد</span>
          <span className="font-medium tabular">{formatToman(row.revenue)}</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground">خدمات</span>
          <span className="font-medium tabular">{formatNumber(row.visits)}</span>
        </div>
      </div>
    </div>
  );
}

/** Horizontal bar chart comparing revenue across experts. */
export function ExpertsBarChart({ experts }: { experts: ExpertReport[] }) {
  const data = experts.slice(0, 12).map((expert) => ({ ...expert }));

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-caption text-muted-foreground">
        داده‌ای برای نمایش نیست.
      </div>
    );
  }

  return (
    <div
      dir="ltr"
      className="w-full"
      style={{ height: Math.min(416, Math.max(168, data.length * 54 + 72)) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
          <defs>
            <linearGradient id="expert-bar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="var(--border)" />
          <XAxis
            type="number"
            tickFormatter={(value: number) => formatCompactNumber(value)}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            orientation="right"
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={120}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ fill: "var(--accent)", fillOpacity: 0.5 }}
          />
          <Bar dataKey="revenue" fill="url(#expert-bar)" radius={[6, 6, 6, 6]} maxBarSize={26}>
            {data.map((entry) => (
              <Cell key={entry.expert_id} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
