import Link from "next/link";
import { cn } from "cn";

/**
 * Public-site lockup: the arched niche mark with a lotus drop, the Persian
 * display wordmark and a small Latin line. Pure SVG + text, so it stays crisp
 * and inherits the surface colour.
 */
export function SiteLogo({
  className,
  href = "/",
  compact = false,
  label = "بیوتی لانژ",
}: {
  className?: string;
  href?: string | null;
  compact?: boolean;
  label?: string;
}) {
  const content = (
    <>
      <SiteMark className="size-10 shrink-0 md:size-11" />
      <span className="flex flex-col gap-0.5 leading-none">
        <span className="display text-jade-deep text-[1.02rem] font-semibold tracking-tight md:text-[1.12rem]">
          {label}
        </span>
        {!compact ? (
          <span className="serif text-champagne text-[0.52rem] tracking-[0.34em] uppercase">
            Beauty Lounge
          </span>
        ) : null}
      </span>
    </>
  );

  if (href === null) {
    return <span className={cn("flex items-center gap-3", className)}>{content}</span>;
  }

  return (
    <Link
      href={href}
      aria-label={`${label} — صفحهٔ اصلی`}
      className={cn(
        "group flex items-center gap-3 rounded-full transition-opacity hover:opacity-85",
        className,
      )}
    >
      {content}
    </Link>
  );
}

export function SiteMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="نشان بیوتی لانژ"
      className={cn("text-jade-deep", className)}
      fill="none"
    >
      <path
        d="M9.5 42.5V21.4a14.5 14.5 0 0 1 29 0v21.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M12.8 42.5V22.2a11.2 11.2 0 0 1 22.4 0v20.3"
        stroke="var(--site-champagne)"
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M24 14.6c3.7 4.8 5.3 7.8 5.3 10.4a5.3 5.3 0 1 1-10.6 0c0-2.6 1.6-5.6 5.3-10.4Z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M17.6 28.4c-2.4-1.3-3.7-3.4-3.8-5.9 1.7.1 3.1.8 4.3 2.1"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M30.4 28.4c2.4-1.3 3.7-3.4 3.8-5.9-1.7.1-3.1.8-4.3 2.1"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="24" cy="36.6" r="1.15" fill="var(--site-champagne)" />
      <path
        d="M17.5 40h13"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}
