import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Providers } from "@/components/providers";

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
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fbf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1209" },
  ],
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
