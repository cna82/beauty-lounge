import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Polished placeholder for modules that are not built yet. Keeps unshipped
 * areas of the panel looking intentional instead of broken.
 */
export function ComingSoon({
  icon: Icon,
  title,
  description,
  features = [],
  badge = "به‌زودی",
  className,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  features?: string[];
  badge?: string;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-card p-8 shadow-soft ring-1 ring-foreground/[0.07] sm:p-12 dark:ring-foreground/10",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute -end-20 -top-24 size-64 rounded-full bg-primary/[0.07] blur-3xl"
      />
      <div className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(60%_60%_at_80%_0%,#000,transparent)] opacity-30" />

      <div className="relative mx-auto flex max-w-xl flex-col items-center text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-brand-gradient text-primary-foreground shadow-brand">
          <Icon className="size-7" aria-hidden="true" />
        </div>

        <Badge variant="gold" className="mt-5">
          {badge}
        </Badge>

        <h2 className="mt-3 text-title">{title}</h2>
        <p className="mt-2 text-caption leading-7 text-muted-foreground">{description}</p>

        {features.length ? (
          <ul className="mt-7 grid w-full gap-2.5 text-start sm:grid-cols-2">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2.5 rounded-lg border border-border/70 bg-surface-2/40 px-3 py-2.5 text-caption"
              >
                <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        ) : null}

        {action ? <div className="mt-7">{action}</div> : null}
      </div>
    </div>
  );
}
