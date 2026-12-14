"use client";

import { useState, type CSSProperties } from "react";
import { MoveLeft, MoveRight } from "lucide-react";
import { cn } from "cn";
import { PlaceholderArt, type ArtTone } from "./decor";

/**
 * Before/after comparison built on a native range input, so it is keyboard
 * accessible and works without pointer drag math. The art is symbolic until
 * consented photography is available.
 */
export function BeforeAfter({
  beforeTone = "warm",
  afterTone = "sage",
  beforeLabel = "پیش",
  afterLabel = "بعد",
  title,
  note,
  className,
}: {
  beforeTone?: ArtTone;
  afterTone?: ArtTone;
  beforeLabel?: string;
  afterLabel?: string;
  title?: string;
  note?: string;
  className?: string;
}) {
  const [position, setPosition] = useState(52);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        className="ba-frame border-ink/10 relative aspect-[4/5] w-full overflow-hidden arch border shadow-[var(--site-shadow-card)] sm:aspect-[5/6]"
        style={{ "--ba-pos": `${position}%` } as CSSProperties}
      >
        {/* after (full) */}
        <div className="ba-layer">
          <PlaceholderArt tone={afterTone} dense />
          <span className="ba-label end-3">{afterLabel}</span>
        </div>

        {/* before (clipped) */}
        <div className="ba-layer ba-before">
          <PlaceholderArt tone={beforeTone} dense />
          <span className="ba-label start-3">{beforeLabel}</span>
        </div>

        <div className="ba-handle" aria-hidden="true">
          <span className="ba-knob">
            <MoveRight className="size-3 opacity-50" />
            <MoveLeft className="size-3 opacity-50" />
          </span>
        </div>

        <input
          type="range"
          min={4}
          max={96}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label="جابه‌جایی مقایسهٔ پیش و بعد"
          className="ba-range"
        />

        {title ? (
          <span className="bg-paper/85 text-jade-deep absolute inset-x-3 top-3 z-3 inline-flex w-fit rounded-full px-3 py-1 text-[0.68rem] font-medium backdrop-blur">
            {title}
          </span>
        ) : null}
      </div>
      {note ? <p className="text-[0.68rem] leading-5 text-muted-foreground/85">{note}</p> : null}
    </div>
  );
}
