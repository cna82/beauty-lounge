import Image from "next/image";
import { cn } from "cn";
import { PlaceholderArt, type ArtTone } from "./decor";

/**
 * Editorial media slot. When `src` is set (via `siteConfig.images` or content
 * records) a real, optimised `next/image` renders; otherwise a designed
 * placeholder keeps the layout beautiful and CLS-free until photos arrive.
 */
export function MediaFrame({
  src,
  alt,
  tone = "sage",
  chip,
  className,
  imageClassName,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  dense,
  children,
}: {
  src?: string | null;
  alt: string;
  tone?: ArtTone;
  chip?: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  dense?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("media-frame", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <PlaceholderArt tone={tone} dense={dense} />
      )}
      {chip ? <span className="media-chip">{chip}</span> : null}
      {children}
    </div>
  );
}

/** Decorative arch frame around arbitrary content, with a fine gold inset line. */
export function ArchFrame({
  children,
  className,
  innerClassName,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div className={cn("arch arch-outline relative p-2.5", className)}>
      <div className={cn("arch relative h-full w-full overflow-hidden", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
