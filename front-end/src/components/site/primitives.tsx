import Link from "next/link";
import type * as React from "react";
import { cn } from "cn";
import { Reveal, type RevealVariant } from "./reveal";

/* ------------------------------------------------------------------ *
 *  Layout primitives shared by every public page.
 * ------------------------------------------------------------------ */

export function Container({
  className,
  narrow,
  children,
  ...props
}: React.ComponentProps<"div"> & { narrow?: boolean }) {
  return (
    <div className={cn(narrow ? "site-container-narrow" : "site-container", className)} {...props}>
      {children}
    </div>
  );
}

type Tone = "cream" | "paper" | "sage" | "jade";

const toneClass: Record<Tone, string> = {
  cream: "bg-cream text-ink",
  paper: "bg-paper text-ink",
  sage: "bg-[linear-gradient(180deg,#eef4ee_0%,#f6f2ea_100%)] text-ink",
  jade: "bg-jade-deep text-cream",
};

export function Section({
  tone = "cream",
  tight,
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & { tone?: Tone; tight?: boolean }) {
  return (
    <section
      className={cn(
        "relative",
        toneClass[tone],
        tight ? "site-section-tight" : "site-section",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function Eyebrow({
  children,
  center,
  className,
}: {
  children: React.ReactNode;
  center?: boolean;
  className?: string;
}) {
  return <span className={cn("eyebrow", center && "eyebrow-center", className)}>{children}</span>;
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "start",
  as: Tag = "h2",
  className,
  titleClassName,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "start" | "center";
  as?: "h1" | "h2" | "h3";
  className?: string;
  titleClassName?: string;
  children?: React.ReactNode;
}) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        centered ? "items-center text-center" : "items-start",
        className,
      )}
    >
      {eyebrow ? (
        <Reveal variant="fade">
          <Eyebrow center={centered}>{eyebrow}</Eyebrow>
        </Reveal>
      ) : null}
      <Reveal delay={60}>
        <Tag
          className={cn(
            "display text-section max-w-[24ch] text-balance",
            centered && "max-w-[30ch]",
            titleClassName,
          )}
        >
          {title}
        </Tag>
      </Reveal>
      {lead ? (
        <Reveal delay={120}>
          <p className={cn("text-lead max-w-[46ch] text-muted-foreground", centered && "mx-auto")}>
            {lead}
          </p>
        </Reveal>
      ) : null}
      {children ? <Reveal delay={160}>{children}</Reveal> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Links styled as buttons.
 * ------------------------------------------------------------------ */

export type ButtonVariant = "jade" | "gold" | "outline" | "light" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClass(
  variant: ButtonVariant = "jade",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(
    "btn",
    variant === "gold" && "btn-gold",
    variant === "outline" && "btn-outline",
    variant === "light" && "btn-light",
    variant === "ghost" && "btn-ghost",
    size === "sm" && "btn-sm",
    size === "lg" && "btn-lg",
    className,
  );
}

export function ButtonLink({
  variant = "jade",
  size = "md",
  className,
  children,
  ...props
}: React.ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

export function ButtonAnchor({
  variant = "jade",
  size = "md",
  className,
  children,
  ...props
}: React.ComponentProps<"a"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <a className={buttonClass(variant, size, className)} {...props}>
      {children}
    </a>
  );
}

/* ------------------------------------------------------------------ *
 *  Reveal wrapper — content stays visible; the marker plays a CSS
 *  entrance animation on mount.
 * ------------------------------------------------------------------ */

export function RevealBlock({
  variant = "up",
  delay = 0,
  className,
  children,
}: {
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal variant={variant} delay={delay} className={className}>
      {children}
    </Reveal>
  );
}

export { Reveal };
export type { RevealVariant };
