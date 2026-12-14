import Link from "next/link";
import { ArrowLeft, ChevronLeft } from "lucide-react";
import { cn } from "cn";
import { Container, Eyebrow } from "./primitives";
import { Botanicals, Sparkle } from "./decor";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="مسیر صفحه" className={cn("text-[0.74rem] text-muted-foreground", className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const last = index === items.length - 1;

          return (
            <li key={item.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="text-jade-deep font-medium">
                  {item.name}
                </span>
              ) : (
                <>
                  <Link
                    href={item.href}
                    className="hover:text-jade-deep rounded-sm transition-colors"
                  >
                    {item.name}
                  </Link>
                  <ChevronLeft aria-hidden="true" className="size-3 opacity-50" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Shared inner-page masthead: soft sage wash, arch line-work, breadcrumb,
 * large display title and optional lead/actions.
 */
export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs,
  actions,
  aside,
  size = "md",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  size?: "md" | "lg";
}) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,var(--site-sage-soft)_0%,var(--site-cream)_88%)] pt-10 pb-[clamp(3.5rem,7vw,6rem)] md:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob bg-sage-soft/70 absolute -end-24 -top-24 size-[22rem] blur-3xl" />
        <div className="blob bg-champagne-soft/60 absolute -start-20 bottom-0 size-[16rem] blur-3xl" />
        <Botanicals className="absolute -end-6 top-10 h-64 w-auto opacity-35 md:h-80" />
        <Sparkle className="absolute start-[12%] top-16 size-6 opacity-70" />
        <svg
          className="text-champagne/35 absolute inset-x-0 bottom-0 h-16 w-full"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 64c120-22 240-30 360-16s240 34 360 22 240-36 360-24 240 22 360 8"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M0 76c120-18 240-24 360-12s240 26 360 18 240-28 360-18 240 16 360 6"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.6"
          />
        </svg>
      </div>

      <Container className="relative">
        {crumbs ? (
          <div className="hero-rise" style={{ "--d": 0 } as React.CSSProperties}>
            <Breadcrumbs items={crumbs} className="mb-7" />
          </div>
        ) : null}

        <div
          className={cn(
            "grid items-end gap-10",
            aside ? "lg:grid-cols-[minmax(0,1fr)_22rem]" : "max-w-3xl",
          )}
        >
          <div>
            {eyebrow ? (
              <div className="hero-rise" style={{ "--d": 1 } as React.CSSProperties}>
                <Eyebrow className="mb-5">{eyebrow}</Eyebrow>
              </div>
            ) : null}
            <div className="hero-rise" style={{ "--d": 2 } as React.CSSProperties}>
              <h1
                className={cn(
                  "display text-jade-deep text-balance",
                  size === "lg" ? "text-hero" : "text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.18]",
                )}
              >
                {title}
              </h1>
            </div>
            {lead ? (
              <div className="hero-rise" style={{ "--d": 3 } as React.CSSProperties}>
                <p className="text-lead mt-6 max-w-[52ch] text-muted-foreground">{lead}</p>
              </div>
            ) : null}
            {actions ? (
              <div className="hero-rise" style={{ "--d": 4 } as React.CSSProperties}>
                <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>
              </div>
            ) : null}
          </div>
          {aside ? (
            <div className="hero-rise hidden lg:block" style={{ "--d": 4 } as React.CSSProperties}>
              {aside}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

/** Small “next step” strip reused at the bottom of content pages. */
export function NextStep({
  title,
  text,
  href,
  cta = "ادامه",
}: {
  title: string;
  text: string;
  href: string;
  cta?: string;
}) {
  return (
    <Link
      href={href}
      className="card-soft card-lift group flex items-center justify-between gap-6 rounded-[1.4rem] px-6 py-5"
    >
      <span className="flex flex-col gap-1">
        <span className="display text-jade-deep text-lg">{title}</span>
        <span className="text-caption text-muted-foreground">{text}</span>
      </span>
      <span className="text-jade flex items-center gap-1.5 text-[0.8rem] font-semibold">
        {cta}
        <ArrowLeft
          className="size-4 transition-transform group-hover:-translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
