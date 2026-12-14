import type { MetadataRoute } from "next";
import { pwaConfig } from "@/config/pwa";
import { siteConfig } from "@/config/site";

/**
 * Web App Manifest. Next serves this as `/manifest.webmanifest` and adds the
 * `<link rel="manifest">` tag automatically (see the Next 16 manifest docs).
 *
 * Icons are generated reproducibly from `src/app/icon.svg` with
 * `npm run pwa:icons` (see `scripts/generate-pwa-icons.mjs`).
 */
export default function manifest(): MetadataRoute.Manifest {
  const shortcutIcon = {
    src: "/pwa/icon-192.png",
    sizes: "192x192",
    type: "image/png",
  } as const;

  return {
    id: "/",
    name: `${siteConfig.name} | کلینیک زیبایی`,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    lang: "fa",
    dir: "rtl",
    start_url: pwaConfig.startUrl,
    scope: pwaConfig.scope,
    display: "standalone",
    orientation: "any",
    background_color: pwaConfig.manifestBackgroundColor,
    theme_color: pwaConfig.themeColor,
    categories: ["health", "medical", "lifestyle"],
    icons: [
      {
        src: "/pwa/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "داشبورد",
        short_name: "داشبورد",
        description: "نمای کلی پنل مدیریت",
        url: "/admin",
        icons: [shortcutIcon],
      },
      {
        name: "نوبت‌ها",
        short_name: "نوبت‌ها",
        description: "تقویم و نوبت‌های امروز",
        url: "/admin/appointments",
        icons: [shortcutIcon],
      },
      {
        name: "خدمات انجام‌شده",
        short_name: "خدمات",
        description: "ثبت و مرور ویزیت‌ها",
        url: "/admin/visits",
        icons: [shortcutIcon],
      },
      {
        name: "مشتریان",
        short_name: "مشتریان",
        description: "پروندهٔ مشتریان",
        url: "/admin/customers",
        icons: [shortcutIcon],
      },
    ],
  };
}
