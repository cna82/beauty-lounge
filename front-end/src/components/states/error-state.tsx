import { TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Reusable error presentation. Works for inline query errors and route-level
 * error boundaries (the retry action is passed in as a node so this component
 * stays a Server Component).
 */
export function ErrorState({
  icon: Icon = TriangleAlert,
  title = "خطایی رخ داد",
  description = "دریافت اطلاعات با مشکل مواجه شد. لطفاً دوباره تلاش کنید.",
  action,
  className,
}: {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-destructive/20 bg-destructive/[0.045] px-6 py-14 text-center",
        className,
      )}
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/15">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-heading">{title}</h3>
      <p className="mt-1.5 max-w-md text-caption text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
