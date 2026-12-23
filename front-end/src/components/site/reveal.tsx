"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "cn";

export type RevealVariant = "up" | "fade" | "start" | "end" | "scale" | "blur";

/**
 * Declarative reveal wrapper. Content is always visible — the `data-reveal`
 * marker only plays a CSS entrance animation on mount (see site.css), so it
 * is safe with SSR/streaming and client-side navigation.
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
