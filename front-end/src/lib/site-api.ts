import { cacheLife, cacheTag } from "next/cache";
import { formatNumber } from "@/lib/format";

/** Internal Laravel base URL used by server components (never the browser proxy). */
const API_BASE =
  process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export type PublicServiceMeta = {
  title: string;
  priceLabel: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Optional live data from the Laravel public services endpoint. The showcase
 * remains fully static when the API is unavailable: prices simply fall back to
 * the `priceNote` copy in the content config.
 */
export async function getPublicServiceMeta(): Promise<Record<string, PublicServiceMeta>> {
  "use cache";
  cacheLife("hours");
  cacheTag("public-services");

  try {
    const response = await fetch(`${API_BASE}/api/v1/public/services`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(1800),
    });

    if (!response.ok) return {};

    const payload: unknown = await response.json();
    const list = Array.isArray(payload)
      ? payload
      : isRecord(payload) && Array.isArray(payload.data)
        ? payload.data
        : [];

    const meta: Record<string, PublicServiceMeta> = {};

    for (const entry of list) {
      if (!isRecord(entry)) continue;
      const slug = typeof entry.slug === "string" ? entry.slug : null;
      const title = typeof entry.title === "string" ? entry.title : null;
      const price = typeof entry.price === "number" ? entry.price : null;
      if (!slug || !title) continue;

      meta[slug] = {
        title,
        priceLabel: price !== null && price > 0 ? `${formatNumber(price)} تومان` : null,
      };
    }

    return meta;
  } catch {
    return {};
  }
}
