import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Providers } from "@/components/providers";
import { pwaConfig } from "@/config/pwa";

/**
 * Typography is loaded once, here, so every route group shares the same
 * self-hosted faces with no build-time network dependency:
 *
 *  · Vazirmatn — body + dense UI + tables (Persian-first)
 *  · Estedad    — Persian display/headings
 *  · Cormorant  — Latin brand wordmark only
 *  · Geist Mono — codes, ids, mono numerics
 *
 * `preload` is limited to the two faces used above the fold to keep the
 * critical path light.
 */
const vazirmatn = localFont({
  src: "./fonts/vazirmatn-variable.woff2",
  variable: "--font-vazirmatn",
  display: "swap",
  weight: "100 900",
  style: "normal",
  preload: true,
  fallback: ["system-ui", "Segoe UI", "Tahoma", "sans-serif"],
});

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
  preload: false,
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

const siteName = "بیوتی لانژ";

export const metadata: Metadata = {
  title: {
    default: `${siteName} | کلینیک زیبایی`,
    template: `%s | ${siteName}`,
  },
  description: "کلینیک زیبایی بیوتی لانژ",
  applicationName: siteName,
  appleWebApp: {
    capable: true,
    title: siteName,
    statusBarStyle: "black-translucent",
  },
  other: {
    // Next emits `mobile-web-app-capable`; older iOS Safari still looks for the
    // Apple-prefixed variant when launching from the home screen.
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    apple: [{ url: "/pwa/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: pwaConfig.viewportLightColor },
    { media: "(prefers-color-scheme: dark)", color: pwaConfig.viewportDarkColor },
  ],
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${estedadArabic.variable} ${estedadLatin.variable} ${cormorant.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
