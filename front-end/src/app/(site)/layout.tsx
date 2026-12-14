import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./site.css";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MobileActionBar } from "@/components/site/mobile-action-bar";
import { JsonLd } from "@/components/site/json-ld";
import { beautySalonJsonLd } from "@/lib/site-jsonld";
import { siteConfig, siteTheme } from "@/config/site";

/* ------------------------------------------------------------------ *
 *  Self-hosted variable fonts, scoped to the showcase route group.
 *  Vazirmatn (body) is loaded once in the root layout; Estedad adds the
 *  display voice and Cormorant supplies tiny Latin editorial accents.
 * ------------------------------------------------------------------ */

const estedadArabic = localFont({
  src: "./fonts/estedad-arabic.woff2",
  variable: "--font-estedad-ar",
  display: "swap",
  weight: "100 900",
  style: "normal",
  preload: true,
  fallback: ["Vazirmatn", "Tahoma", "sans-serif"],
});

const estedadLatin = localFont({
  src: "./fonts/estedad-latin.woff2",
  variable: "--font-estedad-latin",
  display: "swap",
  weight: "100 900",
  style: "normal",
  preload: true,
  fallback: ["Vazirmatn", "system-ui", "sans-serif"],
});

const cormorant = localFont({
  src: "./fonts/cormorant-latin.woff2",
  variable: "--font-cormorant",
  display: "swap",
  weight: "300 700",
  style: "normal",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const fontVars = `${estedadArabic.variable} ${estedadLatin.variable} ${cormorant.variable}`;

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
  },
};

export const viewport: Viewport = {
  themeColor: siteTheme.backgroundColor,
  colorScheme: "light",
};

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`site-shell flex min-h-svh flex-col ${fontVars}`}>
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
