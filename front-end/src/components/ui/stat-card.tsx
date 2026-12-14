import * as React from "react";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { formatNumber } from "@/lib/format";

/**
 * Inline sparkline. Values are oldest → newest; the path is drawn so that in
 * RTL the most recent point sits at the inline start (right) edge.
 */
export function Sparkline({
  data,
  className,
  strokeWidth = 1.75,
}: {
  data: number[];
  className?: string;
  strokeWidth?: number;
}) {
  const points = React.useMemo(() => (data.length > 1 ? [...data].reverse() : data), [data]);
  const gradientId = React.useId();

  if (points.length < 2) return null;

  const width = 100;
  const height = 32;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = width / (points.length - 1);

  const coords = points.map((value, index) => ({
    x: width - index * step,
    y: height - 3 - ((value - min) / span) * (height - 6),
  }));

  const line = coords
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
  const area = `${line} L${coords[coords.length - 1].x.toFixed(2)},${height} L${coords[0].x.toFixed(2)},${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("h-8 w-full text-primary", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export type StatTone = "primary" | "gold" | "success" | "info" | "destructive";

const toneClasses: Record<StatTone, string> = {
  primary: "bg-primary/10 text-primary",
  gold: "bg-gold/15 text-gold",
  success: "bg-success/12 text-success",
  info: "bg-info/12 text-info",
  destructive: "bg-destructive/12 text-destructive",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
  delta,
  hint,
  sparkline,
  emphasis = false,
  className,
  style,
}: {
  label: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  tone?: StatTone;
  /** Percentage change vs. the previous period (real, derived data only). */
  delta?: { value: number; label?: string };
  hint?: string;
  sparkline?: number[];
  emphasis?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const up = delta ? delta.value >= 0 : false;

  return (
    <div
      data-slot="stat-card"
      style={style}
      className={cn(
        "group/stat relative flex flex-col justify-between gap-4 overflow-hidden rounded-xl p-5 shadow-soft ring-1 transition-shadow duration-200 hover:shadow-elevated",
        emphasis
          ? "bg-brand-gradient text-primary-foreground ring-white/10"
          : "bg-card text-card-foreground ring-foreground/[0.07] dark:ring-foreground/10",
        className,
      )}
    >
      {emphasis ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 -top-16 size-40 rounded-full bg-white/10 blur-2xl"
        />
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "text-overline tracking-wider uppercase",
            emphasis ? "text-primary-foreground/75" : "text-muted-foreground",
          )}
        >
          {label}
        </span>
        {Icon ? (
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg",
              emphasis ? "bg-white/15 text-primary-foreground" : toneClasses[tone],
            )}
          >
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        ) : null}
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="text-[1.35rem] leading-tight font-bold tracking-tight break-words tabular sm:text-2xl">
            {value}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {delta ? (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[0.6875rem] font-semibold tabular-nums",
                  emphasis
                    ? "bg-white/15 text-primary-foreground"
                    : up
                      ? "bg-success/12 text-success"
                      : "bg-destructive/12 text-destructive",
                )}
              >
                {up ? (
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="size-3" aria-hidden="true" />
                )}
                {formatNumber(Math.abs(Math.round(delta.value)))}٪
              </span>
            ) : null}
            {delta?.label || hint ? (
              <span
                className={cn(
                  "text-caption",
                  emphasis ? "text-primary-foreground/70" : "text-muted-foreground",
                )}
              >
                {delta?.label ?? hint}
              </span>
            ) : null}
          </div>
        </div>

        {sparkline?.length ? (
          <div className={cn("w-20 shrink-0 self-end", emphasis && "text-primary-foreground")}>
            <Sparkline data={sparkline} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
