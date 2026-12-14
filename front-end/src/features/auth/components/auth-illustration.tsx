/**
 * Decorative SVG for the admin login. Drawn from the clinic's visual language:
 * a lotus, serum drops, a delicate face profile, spa leaves and drifting light
 * particles. Purely decorative (aria-hidden) and animated with the shared
 * `animate-drift` utility, which respects prefers-reduced-motion.
 */
export function AuthIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 520"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id="auth-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id="auth-glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="200" cy="210" r="190" fill="url(#auth-glow)" />

      {/* Face profile */}
      <g
        stroke="url(#auth-stroke)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M258 96c-30 8-52 34-56 68-3 26 4 48 16 64 7 9 10 18 9 29l-2 22" />
        <path d="M247 150c8-4 16-3 21 2M235 196c9 5 19 5 27-1" />
        <path d="M214 228c11 7 23 7 33 0" />
        <path d="M306 118c-8-14-24-24-42-26" />
      </g>

      {/* Serum drops */}
      <g
        stroke="url(#auth-stroke)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M96 120c14 16 23 29 23 42a23 23 0 1 1-46 0c0-13 9-26 23-42Z" />
        <path d="M86 166a9 9 0 0 0 9 9" />
        <path d="M330 246c10 12 17 22 17 31a17 17 0 1 1-34 0c0-9 7-19 17-31Z" />
      </g>

      {/* Leaves */}
      <g
        stroke="url(#auth-stroke)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M64 300c-6-34 22-60 68-57 2 48-26 74-68 57Z" />
        <path d="M70 296c18-16 40-29 62-37" />
        <path d="M338 330c6-26-16-47-52-45-1 38 21 57 52 45Z" />
        <path d="M333 327c-14-12-30-21-47-28" />
      </g>

      {/* Lotus */}
      <g
        stroke="url(#auth-stroke)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M200 470c-24-15-37-40-37-69 0-24 13-48 37-68 24 20 37 44 37 68 0 29-13 54-37 69Z" />
        <path d="M164 470c-26-6-43-22-51-43 16-9 35-11 54-5" />
        <path d="M236 470c26-6 43-22 51-43-16-9-35-11-54-5" />
        <path d="M137 470c-22-4-37-15-46-30 12-7 27-9 42-7" />
        <path d="M263 470c22-4 37-15 46-30-12-7-27-9-42-7" />
      </g>

      {/* Light particles */}
      <g fill="currentColor">
        <circle cx="72" cy="90" r="2.6" opacity="0.7" className="animate-drift" />
        <circle
          cx="150"
          cy="70"
          r="1.8"
          opacity="0.5"
          className="animate-drift [animation-delay:-3s]"
        />
        <circle
          cx="300"
          cy="78"
          r="2.2"
          opacity="0.6"
          className="animate-drift [animation-delay:-6s]"
        />
        <circle
          cx="352"
          cy="150"
          r="1.6"
          opacity="0.45"
          className="animate-drift [animation-delay:-9s]"
        />
        <circle
          cx="60"
          cy="210"
          r="2"
          opacity="0.5"
          className="animate-drift [animation-delay:-2s]"
        />
        <circle
          cx="120"
          cy="410"
          r="2.4"
          opacity="0.55"
          className="animate-drift [animation-delay:-7s]"
        />
        <circle
          cx="300"
          cy="420"
          r="1.8"
          opacity="0.5"
          className="animate-drift [animation-delay:-4s]"
        />
        <circle
          cx="240"
          cy="40"
          r="1.6"
          opacity="0.4"
          className="animate-drift [animation-delay:-11s]"
        />
      </g>
    </svg>
  );
}
