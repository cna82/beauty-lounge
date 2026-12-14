import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Providers } from "@/components/providers";

/**
 * Vazirmatn (variable) is self-hosted so the Persian UI renders with no
 * layout shift and no build-time network dependency. Geist Mono covers
 * numbers, codes and tabular data with a clean Latin face.
 */
const vazirmatn = localFont({
  src: "./fonts/vazirmatn-variable.woff2",
  variable: "--font-vazirmatn",
  display: "swap",
  weight: "100 900",
  style: "normal",
  fallback: ["system-ui", "Segoe UI", "Tahoma", "sans-serif"],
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
    { media: "(prefers-color-scheme: light)", color: "#f7faf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1714" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
