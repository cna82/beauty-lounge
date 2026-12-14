"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { cn } from "cn";

export type RevealVariant = "up" | "fade" | "start" | "end" | "scale" | "blur";

/**
 * A single IntersectionObserver reveal controller. Mounted by `(site)/template.tsx`
 * so it re-scans on every client navigation. Content stays visible when
 * JavaScript is unavailable (`@media (scripting: enabled)` in site.css).
 */
export function RevealObserver() {
  useEffect(() => {
    // Wait for the document to finish loading before the first re-scan. On
    // client-side navigations `readyState` is already "complete", so reveals
    // start in the same frame. Touching class names inside server-rendered
    // trees before React hydrates them would surface as a hydration mismatch.
    let frame = 0;
    let cancelled = false;
    let disconnect: (() => void) | undefined;

    const start = () => {
      if (cancelled) return;

      const shell = document.querySelector(".site-shell");
      if (!shell) return;

      const nodes = Array.from(
        shell.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-inview)"),
      );
      if (nodes.length === 0) return;

      if (typeof IntersectionObserver === "undefined") {
        nodes.forEach((node) => node.classList.add("is-inview"));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
      );

      nodes.forEach((node) => observer.observe(node));
      disconnect = () => observer.disconnect();
    };

    const boot = () => {
      frame = window.requestAnimationFrame(start);
    };

    if (document.readyState === "complete") {
      boot();
    } else {
      window.addEventListener("load", boot, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", boot);
      window.cancelAnimationFrame(frame);
      disconnect?.();
    };
  }, []);

  return null;
}

/**
 * Declarative reveal wrapper. Server-renderable; the observer lives in the
 * layout template, so this adds no client bundle on its own.
 */
export function Reveal({
  variant = "up",
  delay = 0,
  className,
  children,
  id,
  as: Tag = "div",
}: {
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  children: ReactNode;
  id?: string;
  as?: "div" | "span" | "p" | "li" | "figure" | "article" | "section";
}) {
  return (
    <Tag
      id={id}
      data-reveal={variant}
      className={cn(className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
