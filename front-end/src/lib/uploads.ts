import { apiClient } from "./api-client";
import { toPersianDigits } from "./digits";

/** A file stored in private storage, as returned by the API. */
export type UploadedFile = {
  id: number;
  name: string;
  mime: string;
  size: number;
  /** Short-lived signed URL for inline preview. */
  preview_url: string;
  /** Short-lived signed URL that forces a download. */
  download_url: string;
};

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Upload an image to the secure file endpoint, reporting progress (0–100). */
export async function uploadFile(
  file: File,
  options?: { endpoint?: string; onProgress?: (percent: number) => void },
): Promise<UploadedFile> {
  const form = new FormData();
  form.append("file", file);

  const { data } = await apiClient.post<UploadedFile>(options?.endpoint ?? "/admin/files", form, {
    onUploadProgress: (event) => {
      if (event.total) {
        options?.onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    },
  });

  return data;
}

/** Human Persian file size, e.g. "۱٫۲ مگابایت". */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${toPersianDigits(Math.round(bytes / 1024))} کیلوبایت`;

  return `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1))} مگابایت`;
}
