import { cn } from "cn";

const SERIF = "Georgia, 'Times New Roman', 'Amiri', serif";

/**
 * Beauty Lounge monogram: the arched "niche" frame with the overlapping BL
 * monogram and the "Clinic" wordmark. Vector, so it stays crisp at any size and
 * inherits `currentColor` (put it on a brand-coloured surface).
 */
export function BrandMark({
  className,
  title = "بیوتی لانژ",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
      className={cn("size-9 text-brand", className)}
      fill="none"
    >
      <path
        d="M8 44V20a16 16 0 0 1 32 0v24"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x="24"
        y="35"
        textAnchor="middle"
        fontFamily={SERIF}
        fontSize="19"
        fontWeight="400"
        letterSpacing="-1.5"
        fill="currentColor"
      >
        BL
      </text>
    </svg>
  );
}

/** Full lockup: arch + BL monogram + "Clinic" wordmark. */
export function BrandLogo({
  className,
  title = "بیوتی لانژ کلینیک",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 168"
      role="img"
      aria-label={title}
      className={cn("h-32 w-auto text-brand", className)}
      fill="none"
    >
      <path
        d="M14 150V62a46 46 0 0 1 92 0v88"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text
        x="60"
        y="120"
        textAnchor="middle"
        fontFamily={SERIF}
        fontSize="58"
        fontWeight="400"
        letterSpacing="-4"
        fill="currentColor"
      >
        BL
      </text>
      <text
        x="60"
        y="158"
        textAnchor="middle"
        fontFamily={SERIF}
        fontSize="20"
        letterSpacing="4.5"
        fill="currentColor"
      >
        Clinic
      </text>
    </svg>
  );
}
