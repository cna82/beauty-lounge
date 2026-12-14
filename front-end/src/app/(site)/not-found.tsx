import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Home, Sparkles } from "lucide-react";
import { ButtonLink, Container } from "@/components/site/primitives";
import { HeroArt, Botanicals } from "@/components/site/decor";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata({
  title: "صفحه یافت نشد",
  description: "این صفحه در بیوتی لانژ پیدا نشد. از صفحهٔ اصلی یا خدمات شروع کنید.",
  path: "/404",
});

export default function SiteNotFound() {
  return (
    <section className="relative flex min-h-[72svh] items-center overflow-hidden bg-[radial-gradient(120%_100%_at_80%_0%,#e9f0e9_0%,#f6f2ea_55%,#f8f4ec_100%)] py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob bg-sage-soft/60 absolute start-1/3 -top-24 size-[22rem] blur-3xl" />
        <Botanicals className="text-jade/30 absolute -end-12 top-10 h-72 w-auto" />
      </div>

      <Container className="relative grid items-center gap-10 lg:grid-cols-2">
        <div className="max-w-lg">
          <span className="serif text-champagne flex items-center gap-2 text-[0.62rem] tracking-[0.32em] uppercase">
            <Sparkles aria-hidden="true" className="size-4" />
            Page not found
          </span>
          <p className="display text-jade-deep/15 mt-4 text-[5rem] leading-none">۴۰۴</p>
          <h1 className="display text-jade-deep -mt-6 text-[clamp(1.9rem,4vw,3rem)] leading-[1.3]">
            این مسیر به جایی نمی‌رسد.
          </h1>
          <p className="mt-4 text-[0.9rem] leading-8 text-muted-foreground">
            صفحه‌ای که دنبالش بودید پیدا نشد؛ ممکن است نشانی تغییر کرده باشد یا مطلب هنوز منتشر نشده
            باشد. از اینجا ادامه دهید.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/">
              <Home aria-hidden="true" className="size-4" />
              صفحهٔ اصلی
            </ButtonLink>
            <ButtonLink href="/booking" variant="outline">
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو نوبت
            </ButtonLink>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.78rem]">
            {[
              { href: "/services", label: "خدمات" },
              { href: "/gallery", label: "گالری" },
              { href: "/blog", label: "مجله" },
              { href: "/contact", label: "تماس" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover-underline text-jade hover:text-jade-deep font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm opacity-90">
          <HeroArt />
        </div>
      </Container>
    </section>
  );
}
