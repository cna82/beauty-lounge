/** Legend for the trend chart. Kept separate so importing it does not pull Recharts. */
export function TrendLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
      <span className="flex items-center gap-2">
        <span className="inline-block size-3 rounded-sm" style={{ background: "var(--chart-1)" }} />
        درآمد
      </span>
      <span className="flex items-center gap-2">
        <span className="inline-block size-3 rounded-sm" style={{ background: "var(--chart-3)" }} />
        هزینهٔ مصرفی
      </span>
      <span className="flex items-center gap-2">
        <span className="inline-block h-0.5 w-4 rounded" style={{ background: "var(--gold)" }} />
        خدمات انجام‌شده
      </span>
    </div>
  );
}
