import type { Metadata } from "next";
import Link from "next/link";
import { Home, WifiOff } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { OfflineRetry } from "./retry-button";

export const metadata: Metadata = {
  title: "بدون اتصال",
  description: "این صفحه در زمان قطع اتصال اینترنت نمایش داده می‌شود.",
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4 sm:p-6">
      <section className="w-full max-w-md rounded-3xl border border-border/80 bg-card p-6 text-center shadow-floating sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gold-gradient shadow-brand">
          <BrandMark className="size-8" />
        </span>

        <span className="mx-auto mt-5 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <WifiOff aria-hidden="true" className="size-6" />
        </span>

        <h1 className="mt-4 text-title">اتصال اینترنت برقرار نیست</h1>
        <p className="mt-2 text-body text-muted-foreground">
          در حال حاضر نمی‌توانیم به سرور وصل شویم. اتصال خود را بررسی کنید و دوباره تلاش کنید.
          داده‌های حساب شما در حافظهٔ آفلاین نگه‌داری نمی‌شود.
        </p>

        <div className="mt-6 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
          <OfflineRetry />
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <Home aria-hidden="true" className="size-4" />
            بازگشت به خانه
          </Link>
        </div>

        <p className="mt-6 text-caption text-muted-foreground">{siteConfig.name}</p>
      </section>
    </main>
  );
}
