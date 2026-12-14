"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "cn";
import type { FaqItem } from "@/config/content";

/**
 * Accessible accordion implemented with a CSS grid-rows transition.
 * No external dependency; content stays in the DOM for SEO.
 */
export function FaqAccordion({
  items,
  initialOpen = 0,
  className,
}: {
  items: FaqItem[];
  initialOpen?: number | null;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(initialOpen);

  return (
    <div className={cn("divide-ink/8 border-ink/8 divide-y border-y", className)}>
      {items.map((item, index) => {
        const isOpen = open === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-button-${index}`;

        return (
          <div key={item.q} className="faq-item" data-open={isOpen}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full items-start justify-between gap-6 py-5 text-start"
              >
                <span className="text-jade-deep text-[0.95rem] leading-7 font-semibold md:text-[1.02rem]">
                  {item.q}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "border-ink/12 text-jade mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                    isOpen && "border-jade/40 bg-jade text-cream",
                  )}
                >
                  <Plus className="faq-icon size-4" />
                </span>
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} className="faq-panel">
              <div>
                <p className="max-w-[62ch] pb-6 text-[0.86rem] leading-8 text-muted-foreground">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
