"use client";

import { useEffect } from "react";
import "./globals.css";

/**
 * Last-resort error boundary: replaces the root layout, so it must render its
 * own <html>/<body> and load global styles explicitly.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl" className="h-full">
      <body className="flex min-h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-title font-bold text-primary">خطایی رخ داد</h1>
        <p className="max-w-md text-body text-muted-foreground">
          متأسفانه برنامه با مشکل مواجه شد. لطفاً صفحه را دوباره بارگذاری کنید.
        </p>
        <button
          onClick={() => retry()}
          className="mt-2 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          تلاش دوباره
        </button>
      </body>
    </html>
  );
}
