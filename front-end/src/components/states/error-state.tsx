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
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-destructive/30 bg-destructive/5 px-6 py-14 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <h3 className="text-heading">{title}</h3>
      <p className="mt-1 max-w-md text-body text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
