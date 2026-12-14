"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatNumber, formatToman } from "@/lib/format";
import type { LineReport } from "../types";

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

type Slice = { name: string; value: number; visits: number };

function DonutTooltip({
  active,
  payload,
  total,
}: {
  active?: boolean;
  payload?: { payload?: Slice }[];
  total: number;
}) {
  if (!active || !payload?.length) return null;
  const slice = payload[0]?.payload;
  if (!slice) return null;
  const share = total > 0 ? Math.round((slice.value / total) * 100) : 0;

  return (
    <div className="min-w-40 rounded-xl border border-border/80 bg-popover/95 p-3 text-xs shadow-floating backdrop-blur-md">
      <div className="mb-1.5 font-medium text-foreground">{slice.name}</div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">درآمد</span>
        <span className="font-medium tabular">{formatToman(slice.value)}</span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-4">
        <span className="text-muted-foreground">سهم</span>
        <span className="font-medium tabular">{formatNumber(share)}٪</span>
      </div>
    </div>
  );
}

/** Revenue distribution across service lines. */
export function LinesDonut({ lines }: { lines: LineReport[] }) {
  const slices: Slice[] = lines
    .filter((line) => line.revenue > 0)
    .map((line) => ({ name: line.name, value: line.revenue, visits: line.visits }));

  const total = slices.reduce((sum, slice) => sum + slice.value, 0);

  if (!slices.length) {
    return (
      <div className="flex h-56 items-center justify-center text-caption text-muted-foreground">
        دادهٔ درآمدی برای این بازه نیست.
      </div>
    );
  }

  return (
    <div dir="ltr" className="relative h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={slices}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="92%"
            paddingAngle={3}
            cornerRadius={6}
            stroke="var(--card)"
            strokeWidth={2}
          >
            {slices.map((slice, index) => (
              <Cell key={slice.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<DonutTooltip total={total} />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
        <span className="text-[0.6875rem] text-muted-foreground">درآمد کل</span>
        <span className="text-lg font-bold tabular">{formatToman(total)}</span>
      </div>
    </div>
  );
}
