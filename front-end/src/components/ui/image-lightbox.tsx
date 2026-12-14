"use client";

import { Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "cn";

/** Full-size image viewer with a download action. */
export function ImageLightbox({
  open,
  onOpenChange,
  src,
  alt,
  downloadUrl,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string | null;
  alt: string;
  downloadUrl?: string | null;
  title?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl gap-3 p-3 sm:p-4">
        <DialogTitle className="sr-only">{title ?? alt}</DialogTitle>

        <div className="overflow-hidden rounded-xl bg-surface-3">
          {src ? (
            // Signed private-storage URL; next/image cannot optimise it.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              className="mx-auto max-h-[72svh] w-auto max-w-full object-contain"
            />
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-caption text-muted-foreground">{alt}</p>
          {downloadUrl ? (
            <a
              href={downloadUrl}
              download
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <Download className="size-4" />
              دانلود
            </a>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
