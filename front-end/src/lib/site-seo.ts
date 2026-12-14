import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/** Shared social-share artwork (generated from an authored SVG at build time). */
export const OG_IMAGE = "/og/og-image.png";

export function absoluteUrl(path = "/"): string {
  return new URL(path, siteConfig.url).toString();
}

type PageMetaInput = {
  title: string;
  description: string;
  /** Route path used for the canonical URL, e.g. `/services`. */
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
};

/** Per-page metadata with canonical URL + OG/Twitter cards. */
export function pageMetadata({
  title,
  description,
  path,
  image = OG_IMAGE,
  type = "website",
  publishedTime,
}: PageMetaInput): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} — ${title}`,
        },
      ],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
