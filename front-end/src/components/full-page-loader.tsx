import { BrandMark } from "@/components/brand/brand-logo";
import { siteConfig } from "@/config/site";

/**
 * Full-viewport loading state. Uses the brand mark plus a shimmer bar instead
 * of a bare spinner so route transitions feel intentional.
 */
export function FullPageLoader() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-5 bg-background">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-gold-gradient shadow-brand">
          <BrandMark className="size-6" />
        </span>
        <span className="font-heading text-base font-semibold tracking-tight">
          {siteConfig.name}
        </span>
      </div>
      <div className="relative h-1 w-40 overflow-hidden rounded-full bg-surface-3">
        <span className="animate-shimmer absolute inset-y-0 start-0 w-1/3 rounded-full bg-primary" />
      </div>
      <span className="sr-only">در حال بارگذاری…</span>
    </div>
  );
}
