import type { Metadata, Viewport } from "next";
import "./site.css";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MobileActionBar } from "@/components/site/mobile-action-bar";
import { JsonLd } from "@/components/site/json-ld";
import { beautySalonJsonLd } from "@/lib/site-jsonld";
import { siteConfig, siteTheme } from "@/config/site";

/* Fonts (Vazirmatn · Estedad · Cormorant) are loaded once in the root layout
 * and exposed as global CSS variables, so this group only scopes its styles. */

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | کلینیک پوست، مو و زیبایی`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  category: "Beauty clinic",
  keywords: [
    "کلینیک زیبایی",
    "لیزر موهای زائد",
    "جوان‌سازی پوست",
    "هیدرودرمی",
    "مراقبت از مو",
    "لاغری موضعی",
    "بیوتی لانژ",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | کلینیک پوست، مو و زیبایی`,
    description: siteConfig.description,
    url: "/",
    images: [{ url: "/og/og-image.png", width: 1200, height: 630, alt: siteConfig.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | کلینیک پوست، مو و زیبایی`,
    description: siteConfig.description,
    images: ["/og/og-image.png"],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/pwa/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: siteTheme.backgroundColor,
  colorScheme: "light",
};

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="site-shell flex min-h-svh flex-col">
      <a href="#main-content" className="skip-link">
        رفتن به محتوای اصلی
      </a>

      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <SiteFooter />
      <MobileActionBar />

      <JsonLd data={beautySalonJsonLd()} />
    </div>
  );
}
