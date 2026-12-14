import Link from "next/link";
import { ArrowUpLeft, Clock } from "lucide-react";
import { cn } from "cn";
import { categoryLabel, type ServiceRecord } from "@/config/services";
import { ServiceIcon } from "./service-icon";

/** Service card used on the home page and the services index. */
export function ServiceCard({
  service,
  index,
  className,
}: {
  service: ServiceRecord;
  index?: number;
  className?: string;
}) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className={cn(
        "card-soft card-lift card-sheen group relative flex h-full flex-col gap-4 rounded-[1.5rem] p-6",
        className,
      )}
    >
      <span className="flex items-center justify-between">
        <span className="bg-sage-soft text-jade-deep group-hover:bg-jade group-hover:text-cream flex size-11 items-center justify-center rounded-full transition-colors duration-500">
          <ServiceIcon name={service.icon} className="size-5" />
        </span>
        {typeof index === "number" ? (
          <span className="number-badge text-champagne/80 text-[0.9rem]">
            {String(index + 1).padStart(2, "0")}
          </span>
        ) : (
          <span className="chip chip-gold">{categoryLabel(service.category)}</span>
        )}
      </span>

      <span className="flex flex-col gap-2">
        <span className="display text-jade-deep text-[1.18rem] leading-8">{service.title}</span>
        <span className="text-[0.82rem] leading-7 text-muted-foreground">{service.summary}</span>
      </span>

      <span className="border-ink/8 mt-auto flex items-center justify-between border-t pt-4">
        <span className="flex items-center gap-1.5 text-[0.7rem] text-muted-foreground">
          <Clock aria-hidden="true" className="text-jade/70 size-3.5" />
          {service.duration}
        </span>
        <span className="border-ink/10 text-jade-deep group-hover:border-jade group-hover:bg-jade group-hover:text-cream flex size-8 items-center justify-center rounded-full border transition-all duration-300">
          <ArrowUpLeft aria-hidden="true" className="size-4" />
        </span>
      </span>
    </Link>
  );
}
