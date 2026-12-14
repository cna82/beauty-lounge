import type * as React from "react";
import { cn } from "cn";

/* ------------------------------------------------------------------ *
 *  Hand-authored decorative SVG. Everything inherits the scoped site
 *  palette, so it works on cream, sage and deep-jade surfaces.
 * ------------------------------------------------------------------ */

export function Sparkle({ className, size = 16 }: { className?: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn("text-champagne", className)}
      fill="none"
    >
      <path
        d="M12 2.5c.7 4.7 2.3 6.3 7 7-4.7.7-6.3 2.3-7 7-.7-4.7-2.3-6.3-7-7 4.7-.7 6.3-2.3 7-7Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

export function Botanicals({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 320"
      aria-hidden="true"
      className={cn("text-jade pointer-events-none", className)}
      fill="none"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        d="M186 316C152 258 128 202 128 132 128 86 140 48 162 16"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M159 56c-17-2-26-10-29-26 16 1 26 9 29 26Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M145 98c-19 0-30-7-36-22 17-2 29 5 36 22Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M134 142c20-3 33-12 39-29-19-1-32 8-39 29Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M131 190c-21 0-34-8-41-25 20-2 33 6 41 25Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M134 236c20-4 33-14 39-32-20 0-33 10-39 32Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="166" cy="30" r="2" fill="var(--site-champagne)" />
      <circle cx="118" cy="212" r="1.4" fill="var(--site-champagne)" opacity="0.8" />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 *  Hero artwork — a large arch, a minimal face line, droplets and stars.
 * ------------------------------------------------------------------ */

export function HeroArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 540 640"
      aria-hidden="true"
      className={cn("h-auto w-full", className)}
      fill="none"
    >
      <defs>
        <radialGradient id="hero-glow" cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#e7efe9" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#dfe9e1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-arch" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7f1e6" />
          <stop offset="45%" stopColor="#e4ddd0" />
          <stop offset="100%" stopColor="#d3c8b5" />
        </linearGradient>
        <linearGradient id="hero-arch-inner" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#fbf7ef" />
          <stop offset="60%" stopColor="#eef2ec" />
          <stop offset="100%" stopColor="#dfe9e1" />
        </linearGradient>
        <linearGradient id="hero-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2cda6" />
          <stop offset="55%" stopColor="#c3a06a" />
          <stop offset="100%" stopColor="#a3814c" />
        </linearGradient>
        <filter id="hero-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>

      {/* atmosphere */}
      <ellipse cx="270" cy="270" rx="250" ry="255" fill="url(#hero-glow)" />
      <circle cx="270" cy="300" r="205" fill="#dfe9e1" opacity="0.35" filter="url(#hero-blur)" />
      <ellipse
        cx="270"
        cy="310"
        rx="236"
        ry="236"
        stroke="var(--site-champagne)"
        strokeWidth="0.7"
        strokeDasharray="2 10"
        opacity="0.5"
        className="art-orbit"
      />

      {/* outer arch */}
      <path
        d="M92 572V262a178 178 0 0 1 356 0v310"
        fill="url(#hero-arch)"
        stroke="#c9bda9"
        strokeWidth="1.2"
        className="art-float-slow"
      />
      <path
        d="M104 572V264a166 166 0 0 1 332 0v308"
        fill="url(#hero-arch-inner)"
        stroke="var(--site-champagne)"
        strokeWidth="1.1"
        opacity="0.9"
      />
      <path
        d="M118 570V266a152 152 0 0 1 304 0v304"
        stroke="#b9ab94"
        strokeWidth="0.6"
        opacity="0.5"
      />

      {/* minimal face, drawn as one continuous line */}
      <g className="art-float">
        <path
          d="M252 214c-20 10-32 34-32 64 0 20 4 37 12 51 4 7 3 12-2 16l-12 9c-3 2-2 6 2 7l12 3c6 1 8 6 7 12l-3 20c-1 8 3 13 12 14l15 1c9 1 14 7 14 16v16"
          stroke="var(--site-jade-deep)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.72"
          className="art-draw-slow"
        />
        <path
          d="M254 218c15-6 28-2 36 10 8 13 9 33 4 53-3 12-8 22-15 29"
          stroke="var(--site-jade-deep)"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.38"
        />
        <path
          d="M233 306c8-4 17-4 26 0-7 6-18 6-26 0Z"
          stroke="var(--site-jade-deep)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.55"
        />
        <path
          d="M246 349c6 3 12 3 18 0"
          stroke="var(--site-clay)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M280 244c14 5 20 18 18 34-1 10-5 18-11 24"
          stroke="var(--site-jade)"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.45"
        />
      </g>

      {/* botanical branch inside the arch */}
      <g className="art-sway" opacity="0.85">
        <path
          d="M356 470c-24-34-36-70-34-108 2-30 10-56 24-78"
          stroke="var(--site-jade)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M346 330c-22-4-35-14-40-32 20-1 34 9 40 32Z"
          fill="var(--site-jade)"
          fillOpacity="0.09"
          stroke="var(--site-jade)"
          strokeWidth="0.9"
        />
        <path
          d="M330 384c-21-2-34-10-41-27 20-3 34 6 41 27Z"
          fill="var(--site-jade)"
          fillOpacity="0.09"
          stroke="var(--site-jade)"
          strokeWidth="0.9"
        />
        <path
          d="M336 432c19-4 32-14 38-32-20 0-33 10-38 32Z"
          fill="var(--site-jade)"
          fillOpacity="0.09"
          stroke="var(--site-jade)"
          strokeWidth="0.9"
        />
        <circle cx="364" cy="286" r="2" fill="var(--site-champagne)" />
      </g>

      {/* serum droplets */}
      <g>
        <path
          d="M176 430c10 13 15 21 15 28a15 15 0 1 1-30 0c0-7 5-15 15-28Z"
          fill="url(#hero-gold)"
          fillOpacity="0.28"
          stroke="var(--site-champagne)"
          strokeWidth="1.1"
          className="art-float-reverse"
        />
        <path
          d="M198 470c7 9 10 15 10 20a10 10 0 1 1-20 0c0-5 3-11 10-20Z"
          fill="#fffdf8"
          fillOpacity="0.65"
          stroke="var(--site-champagne)"
          strokeWidth="0.9"
          className="art-float"
        />
        <circle cx="176" cy="470" r="3.2" fill="var(--site-champagne)" opacity="0.55" />
      </g>

      {/* soft waves */}
      <g stroke="var(--site-jade)" strokeWidth="0.7" opacity="0.28" strokeLinecap="round">
        <path d="M132 592c34-12 70-12 104 0s70 12 104 0 54-10 68-4" />
        <path d="M146 606c30-10 62-10 94 0s64 10 96 0 46-8 58-3" opacity="0.7" />
        <path d="M166 618c24-7 49-7 74 0s51 7 76 0 36-5 46-1" opacity="0.45" />
      </g>

      {/* twinkles */}
      <g className="art-twinkle" fill="var(--site-champagne)">
        <path d="M406 186c.5 3.4 1.7 4.6 5.1 5.1-3.4.5-4.6 1.7-5.1 5.1-.5-3.4-1.7-4.6-5.1-5.1 3.4-.5 4.6-1.7 5.1-5.1Z" />
      </g>
      <g className="art-twinkle" fill="var(--site-jade)">
        <path d="M120 342c.6 3.9 1.9 5.2 5.8 5.8-3.9.6-5.2 1.9-5.8 5.8-.6-3.9-1.9-5.2-5.8-5.8 3.9-.6 5.2-1.9 5.8-5.8Z" />
      </g>
      <g className="art-twinkle" fill="var(--site-clay)">
        <path d="M452 356c.4 2.8 1.4 3.8 4.2 4.2-2.8.4-3.8 1.4-4.2 4.2-.4-2.8-1.4-3.8-4.2-4.2 2.8-.4 3.8-1.4 4.2-4.2Z" />
      </g>

      {/* small orbiting dot pair */}
      <g className="art-orbit-reverse" style={{ transformOrigin: "270px 300px" }}>
        <circle cx="270" cy="64" r="4" fill="var(--site-champagne)" />
        <circle
          cx="270"
          cy="64"
          r="9"
          stroke="var(--site-champagne)"
          strokeWidth="0.7"
          opacity="0.5"
        />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 *  Replaceable editorial media. Renders authored abstract art unless a
 *  real image path is supplied to <MediaFrame />.
 * ------------------------------------------------------------------ */

export type ArtTone = "warm" | "cool" | "sage" | "rose";

const toneGradients: Record<ArtTone, [string, string, string]> = {
  warm: ["#f8efe0", "#ecd9bd", "#d8c09e"],
  cool: ["#eef2f1", "#d8e4df", "#b9cdc4"],
  sage: ["#eff4ec", "#dce9dc", "#bfd2bf"],
  rose: ["#f8eee9", "#ecd8d0", "#d8b8ac"],
};

export function PlaceholderArt({
  tone = "sage",
  className,
  dense = false,
}: {
  tone?: ArtTone;
  className?: string;
  dense?: boolean;
}) {
  const [light, mid, deep] = toneGradients[tone];

  return (
    <svg
      viewBox="0 0 480 600"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      className={cn("absolute inset-0 h-full w-full", className)}
      fill="none"
    >
      <defs>
        <linearGradient id={`art-bg-${tone}`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
        <radialGradient id={`art-glow-${tone}`} cx="30%" cy="18%" r="70%">
          <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fffdf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="600" fill={`url(#art-bg-${tone})`} />
      <rect width="480" height="600" fill={`url(#art-glow-${tone})`} />

      <path
        d="M84 560V284a156 156 0 0 1 312 0v276"
        stroke="#fffdf8"
        strokeWidth="1.4"
        opacity="0.7"
      />
      <path
        d="M104 560V288a136 136 0 0 1 272 0v272"
        stroke="var(--site-champagne)"
        strokeWidth="0.9"
        opacity="0.6"
      />
      <path
        d="M240 190c34 44 49 71 49 95a49 49 0 1 1-98 0c0-24 15-51 49-95Z"
        stroke="#fffdf8"
        strokeWidth="1.3"
        fill="#fffdf8"
        fillOpacity="0.12"
        opacity="0.85"
      />
      <path
        d="M132 456c40-26 82-40 124-42 44-2 79 8 104 32"
        stroke="#fffdf8"
        strokeWidth="1"
        opacity="0.5"
      />
      {dense ? (
        <g stroke="#fffdf8" strokeWidth="0.7" opacity="0.45">
          <path d="M100 520c44-14 88-14 132 0s88 14 132 0" />
          <path d="M118 538c38-11 76-11 114 0s76 11 114 0" />
        </g>
      ) : null}
      <circle cx="92" cy="118" r="3" fill="var(--site-champagne)" opacity="0.8" />
      <circle cx="404" cy="196" r="2.2" fill="#fffdf8" opacity="0.8" />
      <path
        d="M404 420c2.4 13 6.4 17 19.4 19.4-13 2.4-17 6.4-19.4 19.4-2.4-13-6.4-17-19.4-19.4 13-2.4 17-6.4 19.4-19.4Z"
        fill="#fffdf8"
        opacity="0.5"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 *  A wide arch divider used under page headings.
 * ------------------------------------------------------------------ */

export function ArchLine({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 24"
      aria-hidden="true"
      className={cn("text-champagne h-5 w-40", className)}
      fill="none"
    >
      <path d="M2 22V12a9 9 0 0 1 18 0v10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <path d="M30 22v-9a6 6 0 0 1 12 0v9" stroke="currentColor" strokeWidth="0.8" opacity="0.35" />
      <path d="M150 12h20" stroke="currentColor" strokeWidth="1" />
      <circle cx="160" cy="12" r="3" fill="currentColor" fillOpacity="0.3" />
      <path d="M300 22V12a9 9 0 0 1 18 0v10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <path
        d="M278 22v-9a6 6 0 0 1 12 0v9"
        stroke="currentColor"
        strokeWidth="0.8"
        opacity="0.35"
      />
    </svg>
  );
}

export function NoiseGrain(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" {...props} />
  );
}
