"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatJalaliDate, formatNumber } from "@/lib/format";

export type VisitsTrendPoint = { period: string; visits: number };

type TooltipPayloadItem = { value?: number };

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

  return (
    <div className="rounded-xl border border-border/80 bg-popover/95 px-3 py-2 text-xs shadow-floating backdrop-blur-md">
      <div className="mb-1 font-medium text-foreground">{label}</div>
      <div className="text-muted-foreground">
        خدمات:{" "}
        <span className="font-medium text-foreground tabular">
          {formatNumber(Number(payload[0]?.value ?? 0))}
        </span>
      </div>
    </div>
  );
}

/**
 * Visit volume per week — the operational dashboard deliberately shows no money,
 * only how many customers were seen.
 */
export function VisitsTrendChart({ points }: { points: VisitsTrendPoint[] }) {
  const data = points.map((point) => ({
    ...point,
    label: formatJalaliDate(new Date(point.period), { month: "short", day: "numeric" }),
  }));

  return (
    <div dir="ltr" className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id="visits-bar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.95} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.45} />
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
            orientation="right"
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ fill: "var(--accent)", fillOpacity: 0.5, radius: 8 }}
          />
          <Bar dataKey="visits" fill="url(#visits-bar)" radius={[8, 8, 2, 2]} maxBarSize={38} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
