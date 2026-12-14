import { cn } from "@/lib/utils";

export type SummaryItem = {
  label: string;
  value: React.ReactNode;
  /** Render the value left-to-right (numbers, codes, phones). */
  ltr?: boolean;
};

/**
 * Compact fact strip used at the top of edit/detail screens so the record's
 * key facts are visible without scanning the form.
 */
export function RecordSummary({ items, className }: { items: SummaryItem[]; className?: string }) {
  const visible = items.filter((item) => item.value !== null && item.value !== undefined);
  if (!visible.length) return null;

  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-4 rounded-xl bg-card px-5 py-4 shadow-soft ring-1 ring-foreground/[0.07] sm:grid-cols-2 lg:grid-cols-4 dark:ring-foreground/10",
        className,
      )}
    >
      {visible.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-overline tracking-wider text-muted-foreground uppercase">
            {item.label}
          </dt>
          <dd
            className={cn("mt-1.5 truncate text-sm font-medium", item.ltr && "text-start tabular")}
            dir={item.ltr ? "ltr" : undefined}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
