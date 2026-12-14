import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Friendly empty state with an optional call to action. Used inline inside
 * cards/tables and for whole pages.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-card/60 px-6 py-14 text-center",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(60%_60%_at_50%_40%,#000,transparent)] opacity-40"
      />
      <div className="relative flex flex-col items-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
          <Icon className="size-6" aria-hidden="true" />
        </div>
        <h3 className="text-heading">{title}</h3>
        <p className="mt-1.5 max-w-md text-caption text-muted-foreground">{description}</p>
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </div>
  );
}
