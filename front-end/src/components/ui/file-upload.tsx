"use client";

import * as React from "react";
import { toast } from "sonner";
import { Download, Eye, ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  formatFileSize,
  uploadFile,
  type UploadedFile,
} from "@/lib/uploads";
import { cn } from "cn";

/**
 * Drag-and-drop image upload with thumbnail, lightbox preview, download,
 * replace, remove and a progress bar. Uploads immediately to the secure file
 * endpoint and hands the resulting file back to the caller (so it works for
 * both "new" and "edit" flows).
 */
export function FileUpload({
  value,
  onChange,
  endpoint,
  disabled,
  emptyLabel = "تصویر را اینجا رها کنید یا انتخاب کنید",
  hint,
  className,
}: {
  value: UploadedFile | null;
  onChange: (file: UploadedFile | null) => void;
  endpoint?: string;
  disabled?: boolean;
  emptyLabel?: string;
  hint?: string;
  className?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [lightbox, setLightbox] = React.useState(false);

  const maxBytes = MAX_UPLOAD_BYTES;

  async function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      toast.error("فقط تصویر JPG، PNG یا WebP مجاز است.");
      return;
    }
    if (file.size > maxBytes) {
      toast.error(`حجم تصویر نباید بیشتر از ${formatFileSize(maxBytes)} باشد.`);
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await uploadFile(file, { endpoint, onProgress: setProgress });
      onChange(uploaded);
      toast.success("تصویر بارگذاری شد.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const hiddenInput = (
    <input
      ref={inputRef}
      type="file"
      accept={ALLOWED_IMAGE_TYPES.join(",")}
      className="hidden"
      disabled={disabled || uploading}
      onChange={(event) => void handleFiles(event.target.files)}
    />
  );

  if (value) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 bg-surface-2/40 p-2.5">
          <button
            type="button"
            onClick={() => setLightbox(true)}
            className="group relative size-20 shrink-0 overflow-hidden rounded-lg ring-1 ring-foreground/10 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-label="نمایش بزرگ تصویر"
          >
            {/* Signed private-storage thumbnail. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value.preview_url}
              alt={value.name}
              className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              <Eye className="size-5 text-white" />
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-caption font-medium">{value.name}</p>
            <p className="text-[0.6875rem] text-muted-foreground">{formatFileSize(value.size)}</p>
          </div>

          <div className="flex items-center gap-1">
            <a
              href={value.download_url}
              download
              className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }))}
              aria-label="دانلود تصویر"
            >
              <Download className="size-4" />
            </a>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="جایگزینی تصویر"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="حذف تصویر"
              disabled={disabled || uploading}
              onClick={() => onChange(null)}
            >
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        </div>

        {uploading ? <Progress value={progress} /> : null}
        {hiddenInput}

        <ImageLightbox
          open={lightbox}
          onOpenChange={setLightbox}
          src={value.preview_url}
          downloadUrl={value.download_url}
          alt={value.name}
        />
      </div>
    );
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label={emptyLabel}
        aria-disabled={disabled || uploading}
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && !disabled && !uploading) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) void handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-7 text-center transition-colors duration-150 outline-none",
          dragging
            ? "border-primary bg-primary/5"
            : "border-border bg-surface-2/30 hover:border-primary/40 hover:bg-surface-2/60",
          (disabled || uploading) && "pointer-events-none opacity-60",
        )}
      >
        <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          {dragging ? <UploadCloud className="size-5" /> : <ImagePlus className="size-5" />}
        </span>
        <p className="text-caption font-medium text-foreground">{emptyLabel}</p>
        <p className="text-[0.6875rem] text-muted-foreground">
          {hint ?? "JPG، PNG یا WebP — حداکثر ۵ مگابایت"}
        </p>
      </div>

      {uploading ? <Progress value={progress} /> : null}
      {hiddenInput}
    </div>
  );
}
