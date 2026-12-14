import { Quote } from "lucide-react";
import { cn } from "cn";
import { testimonials, testimonialNote } from "@/config/content";
import { Reveal } from "./reveal";
import { Sparkle } from "./decor";

/**
 * Testimonials are explicitly sample copy until the clinic collects consent
 * for real quotes. Rendered as a native scroll-snap strip (no carousel JS).
 */
export function TestimonialsStrip({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <div className="snap-strip -mx-1 px-1 pb-4">
        {testimonials.map((item, index) => (
          <Reveal
            key={item.name + index}
            as="figure"
            delay={index * 70}
            className="card-soft flex w-[19.5rem] flex-col justify-between gap-6 rounded-[1.5rem] p-6 sm:w-[23rem] md:w-[26rem]"
          >
            <div>
              <div className="flex items-center justify-between">
                <Quote aria-hidden="true" className="text-champagne size-7" />
                <span className="text-champagne flex items-center gap-1" aria-hidden="true">
                  <Sparkle className="size-3" />
                  <Sparkle className="size-2 opacity-60" />
                  <Sparkle className="size-2.5 opacity-40" />
                </span>
              </div>
              <blockquote className="text-ink/85 mt-5 text-[0.9rem] leading-8">
                «{item.quote}»
              </blockquote>
            </div>
            <figcaption className="border-ink/8 flex items-center gap-3 border-t pt-4">
              <span className="bg-sage-soft text-jade-deep flex size-9 items-center justify-center rounded-full text-[0.72rem] font-semibold">
                {item.name.slice(0, 1)}
              </span>
              <span className="flex flex-col">
                <span className="text-jade-deep text-[0.8rem] font-semibold">{item.name}</span>
                <span className="text-[0.68rem] text-muted-foreground">{item.context}</span>
              </span>
            </figcaption>
          </Reveal>
        ))}
      </div>
      <p className="mt-3 text-[0.68rem] leading-5 text-muted-foreground/85">{testimonialNote}</p>
    </div>
  );
}
