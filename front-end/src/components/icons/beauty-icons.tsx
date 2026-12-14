import * as React from "react";
import { cn } from "cn";

/**
 * Custom icon set hand-drawn for the clinic domain. All share lucide's
 * geometry (24×24, 1.75 stroke, round caps) so they sit perfectly beside
 * lucide icons in the same UI.
 */

type IconProps = React.SVGProps<SVGSVGElement> & { className?: string };

function createIcon(displayName: string, path: React.ReactNode) {
  function Icon({ className, ...props }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={cn("size-4", className)}
        {...props}
      >
        {path}
      </svg>
    );
  }
  Icon.displayName = displayName;

  return Icon;
}

/* ------------------------------ Decorative ------------------------------ */

export const IconSerumDrop = createIcon(
  "IconSerumDrop",
  <>
    <path d="M12 3.2c3.3 3.7 5.6 6.8 5.6 9.9a5.6 5.6 0 1 1-11.2 0c0-3.1 2.3-6.2 5.6-9.9Z" />
    <path d="M9.6 14.2a2.4 2.4 0 0 0 2.4 2.4" />
  </>,
);

export const IconFace = createIcon(
  "IconFace",
  <>
    <path d="M12 3.5c3.6 0 6 3 6 7.4 0 4.9-2.7 9.6-6 9.6s-6-4.7-6-9.6c0-4.4 2.4-7.4 6-7.4Z" />
    <path d="M9.3 10.2h1.4M13.3 10.2h1.4" />
    <path d="M12 10.5v3.2M10.9 16.1c.7.5 1.5.5 2.2 0" />
  </>,
);

export const IconLeaf = createIcon(
  "IconLeaf",
  <>
    <path d="M4.5 19.5C3.5 12 9 5 20 4.5c.5 10.5-5.5 15.5-13 14.5" />
    <path d="M4.8 19.2C8 15.5 12.4 12.3 18 10" />
  </>,
);

export const IconLotus = createIcon(
  "IconLotus",
  <>
    <path d="M12 20c-2.6-1.6-4-4.4-4-7.6 0-2.6 1.4-5.2 4-7.4 2.6 2.2 4 4.8 4 7.4 0 3.2-1.4 6-4 7.6Z" />
    <path d="M8 20c-2.8-.6-4.6-2.4-5.4-4.6 1.7-1 3.7-1.2 5.7-.6" />
    <path d="M16 20c2.8-.6 4.6-2.4 5.4-4.6-1.7-1-3.7-1.2-5.7-.6" />
  </>,
);

export const IconStones = createIcon(
  "IconStones",
  <>
    <ellipse cx="12" cy="8" rx="5.2" ry="3.2" />
    <ellipse cx="12" cy="13.6" rx="7" ry="3.4" />
    <ellipse cx="12" cy="19" rx="8.6" ry="2.6" />
  </>,
);

export const IconSparkle = createIcon(
  "IconSparkle",
  <>
    <path d="M12 3.5c.6 3.7 1.8 4.9 5.5 5.5-3.7.6-4.9 1.8-5.5 5.5-.6-3.7-1.8-4.9-5.5-5.5 3.7-.6 4.9-1.8 5.5-5.5Z" />
    <path d="M18.5 15c.3 1.6.8 2.1 2.4 2.4-1.6.3-2.1.8-2.4 2.4-.3-1.6-.8-2.1-2.4-2.4 1.6-.3 2.1-.8 2.4-2.4Z" />
  </>,
);

export const IconFaceMask = createIcon(
  "IconFaceMask",
  <>
    <path d="M4 8.5c2.5-1.6 5.3-2.4 8-2.4s5.5.8 8 2.4" />
    <path d="M4 8.5v3.2c0 3 3 5.6 8 8 5-2.4 8-5 8-8V8.5" />
    <path d="M9 10.5c.7-.3 1.3-.4 2-.4M15 10.5c-.7-.3-1.3-.4-2-.4" />
  </>,
);

export const IconMassageLaser = createIcon(
  "IconMassageLaser",
  <>
    <path d="M14.5 3.5 20 9l-3.5 3.5-5.5-5.5 3.5-3.5Z" />
    <path d="m11 7 6 6-5.4 5.4a2.8 2.8 0 0 1-4-4L11 7Z" />
    <path d="M5 19c-.9.9-2.2.9-3 0" />
  </>,
);

export const IconBodySlim = createIcon(
  "IconBodySlim",
  <>
    <circle cx="12" cy="4.4" r="1.9" />
    <path d="M12 7c-1.6 0-2.6.9-2.9 2.3L8 14.5" />
    <path d="M12 7c1.6 0 2.6.9 2.9 2.3l1.1 5.2" />
    <path d="M8.4 12.4h7.2" />
    <path d="M9.5 16.6 8 20.5M14.5 16.6 16 20.5" />
  </>,
);

export const IconSyringe = createIcon(
  "IconSyringe",
  <>
    <path d="m14.5 4 5.5 5.5" />
    <path d="m17.5 5.5 1 1" />
    <path d="M4 20l3.5-3.5" />
    <path d="m6.5 15.5 8-8 3 3-8 8a2.1 2.1 0 0 1-3-3Z" />
    <path d="m9 13 2 2" />
  </>,
);

export const IconVial = createIcon(
  "IconVial",
  <>
    <path d="M9 3.5h6" />
    <path d="M10 3.5v12.2a2 2 0 0 0 4 0V3.5" />
    <path d="M10 11h4" />
    <path d="M12 17.7V20" />
  </>,
);

export const IconStethoscope = createIcon(
  "IconStethoscope",
  <>
    <path d="M5 3.5v4a4 4 0 0 0 8 0v-4" />
    <path d="M5 3.5H3.5M13 3.5h1.5" />
    <path d="M9 11.5V14a5 5 0 0 0 5 5 4 4 0 0 0 4-4v-1.2" />
    <circle cx="18" cy="9.6" r="2.1" />
  </>,
);

/* --------------------------- Personnel types ---------------------------- */

export const IconSecretary = createIcon(
  "IconSecretary",
  <>
    <circle cx="12" cy="7.5" r="3" />
    <path d="M6 20.5a6 6 0 0 1 12 0" />
    <path d="M4 6.5h2.2M17.8 6.5H20" />
    <path d="M4 6.5v3a3 3 0 0 0 3 3M20 6.5v3a3 3 0 0 1-3 3" />
    <path d="M7 13v1.5" />
  </>,
);

export const IconOperator = createIcon(
  "IconOperator",
  <>
    <path d="M5 13v-1a7 7 0 0 1 14 0v1" />
    <path d="M5 13a2 2 0 0 1 2 2v1.5a2 2 0 0 1-4 0V15a2 2 0 0 1 2-2Z" />
    <path d="M19 13a2 2 0 0 1 2 2v1.5a2 2 0 0 1-4 0V15a2 2 0 0 1 2-2Z" />
    <path d="M12 20h2a4 4 0 0 0 4-4" />
  </>,
);

export const IconDoctor = IconStethoscope;

export const IconFacialExpert = createIcon(
  "IconFacialExpert",
  <>
    <path d="M12 4c3.4 0 5.6 2.8 5.6 6.9 0 4.6-2.5 9-5.6 9s-5.6-4.4-5.6-9C6.4 6.8 8.6 4 12 4Z" />
    <path d="M9.5 10h1.2M13.3 10h1.2" />
    <path d="M10.5 14.6c1 .6 2 .6 3 0" />
    <path d="M18.5 4.5c.3 1.4.7 1.8 2.1 2.1-1.4.3-1.8.7-2.1 2.1-.3-1.4-.7-1.8-2.1-2.1 1.4-.3 1.8-.7 2.1-2.1Z" />
  </>,
);

export const IconSlimmingExpert = createIcon(
  "IconSlimmingExpert",
  <>
    <circle cx="11" cy="4.6" r="1.9" />
    <path d="M11 7.4c-1.5 0-2.4.8-2.7 2.1L7.6 13" />
    <path d="M11 7.4c1.5 0 2.4.8 2.7 2.1l.7 3.5" />
    <path d="M8 12h6.2" />
    <path d="M9 15.5 8 20.4M13.4 15.5 14.4 20.4" />
    <path d="M18.5 4.2c.3 1.5.8 2 2.3 2.3-1.5.3-2 .8-2.3 2.3-.3-1.5-.8-2-2.3-2.3 1.5-.3 2-.8 2.3-2.3Z" />
  </>,
);

/** Map of personnel type → icon, used in the selector and lists. */
export const personnelTypeIcons = {
  secretary: IconSecretary,
  operator: IconOperator,
  doctor: IconDoctor,
  facial: IconFacialExpert,
  slimming: IconSlimmingExpert,
} as const;
