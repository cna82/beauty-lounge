import Link from "next/link";
import { cacheLife } from "next/cache";
import { CalendarCheck, Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { siteConfig, legalNav, siteNav } from "@/config/site";
import { featuredServices } from "@/config/services";
import { Container, ButtonLink } from "./primitives";
import { Botanicals, Sparkle } from "./decor";
import { SiteLogo } from "./logo";
import { BackToTop } from "./back-to-top";

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.1" cy="6.9" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const socialIcons = {
  instagram: InstagramGlyph,
  telegram: Send,
  whatsapp: MessageCircle,
  eitaa: MessageCircle,
} as const;

function CtaBand() {
  return (
    <div className="site-container relative pb-16 md:pb-20">
      <div className="line-pattern grain bg-jade-deep text-cream relative overflow-hidden rounded-[2rem] px-6 py-14 text-center md:px-14 md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="blob bg-sage/10 absolute -start-16 -top-20 size-[20rem] blur-3xl" />
          <div className="blob bg-champagne/10 absolute -end-10 -bottom-24 size-[22rem] blur-3xl" />
          <Botanicals className="text-cream/25 absolute -end-10 -bottom-16 h-72 w-auto" />
          <Botanicals flip className="text-cream/15 absolute -start-12 top-0 h-56 w-auto" />
          <svg
            viewBox="0 0 900 200"
            className="text-champagne/25 absolute inset-x-0 top-0 h-32 w-full"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 40c150 40 300 48 450 24s300-52 450-24"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            <path
              d="M0 70c150 34 300 40 450 18s300-44 450-18"
              stroke="currentColor"
              strokeWidth="0.5"
              opacity="0.6"
            />
          </svg>
        </div>

        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
          <span className="serif text-champagne flex items-center gap-2 text-[0.62rem] tracking-[0.34em] uppercase">
            <Sparkle className="size-3.5" />
            Your moment of care
          </span>
          <h2 className="display text-[clamp(1.9rem,4.4vw,3.4rem)] leading-[1.22] text-balance">
            وقتِ خودتان را برای خودتان بگذارید.
          </h2>
          <p className="text-cream/75 max-w-xl text-[0.95rem] leading-8">
            یک نوبت، یک گفت‌وگو، یک شروع آرام. ما اینجا هستیم تا مسیر مراقبت از پوست و موی شما را با
            هم پیدا کنیم.
          </p>
          <div className="mt-2 flex flex-col items-center gap-3 sm:flex-row">
            <ButtonLink href="/booking" variant="gold" size="lg">
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو نوبت
            </ButtonLink>
            <a
              href={`tel:${siteConfig.contact.phone}`}
              className="btn btn-outline btn-lg border-cream/25 text-cream hover:bg-cream/10"
            >
              <Phone aria-hidden="true" className="size-4" />
              <span dir="ltr" className="font-mono text-sm">
                {siteConfig.contact.phoneDisplay}
              </span>
            </a>
          </div>
          <p className="text-cream/55 mt-1 flex items-center gap-1.5 text-[0.72rem]">
            <Clock aria-hidden="true" className="size-3.5" />
            {siteConfig.hours[0]?.days}، {siteConfig.hours[0]?.time}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Cached so reading the clock never blocks prerendering. */
async function copyrightYear(): Promise<number> {
  "use cache";
  cacheLife("days");

  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await copyrightYear();

  return (
    <footer className="site-footer bg-cream relative mt-auto">
      <CtaBand />

      <div className="border-ink/8 border-t bg-[linear-gradient(180deg,var(--site-cream),var(--site-sage-soft))]">
        <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1.2fr] lg:gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-5">
            <SiteLogo />
            <p className="max-w-xs text-[0.83rem] leading-7 text-muted-foreground">
              {siteConfig.description} اینجا، زیبایی با آرامش، دقت و احترام به انتخاب شما همراه است.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {siteConfig.socials.map((social) => {
                const Icon = socialIcons[social.key];
                return (
                  <a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`${social.label} ${siteConfig.name}`}
                    className="border-ink/10 bg-paper/60 text-jade-deep hover:border-champagne/60 hover:bg-paper hover:text-jade flex size-9 items-center justify-center rounded-full border transition-colors"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick links */}
          <nav aria-label="دسترسی سریع" className="flex flex-col gap-3">
            <h3 className="text-jade-deep text-[0.72rem] font-semibold tracking-[0.16em] uppercase">
              دسترسی سریع
            </h3>
            <ul className="flex flex-col gap-2">
              {siteNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover-underline hover:text-jade-deep text-[0.83rem] text-muted-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label="خدمات" className="flex flex-col gap-3">
            <h3 className="text-jade-deep text-[0.72rem] font-semibold tracking-[0.16em] uppercase">
              خدمات
            </h3>
            <ul className="flex flex-col gap-2">
              {featuredServices.slice(0, 6).map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="hover-underline hover:text-jade-deep text-[0.83rem] text-muted-foreground transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services"
                  className="text-jade hover:text-jade-deep text-[0.83rem] font-semibold transition-colors"
                >
                  همهٔ خدمات
                </Link>
              </li>
            </ul>
          </nav>

          {/* Contact */}
          <div className="flex flex-col gap-3">
            <h3 className="text-jade-deep text-[0.72rem] font-semibold tracking-[0.16em] uppercase">
              تماس و آدرس
            </h3>
            <ul className="flex flex-col gap-2.5 text-[0.83rem] text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin aria-hidden="true" className="text-jade mt-0.5 size-4 shrink-0" />
                <a
                  href={siteConfig.contact.mapLink}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-jade-deep leading-6 transition-colors"
                >
                  {siteConfig.contact.address}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone aria-hidden="true" className="text-jade size-4 shrink-0" />
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  dir="ltr"
                  className="hover:text-jade-deep font-mono text-[0.8rem] transition-colors"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail aria-hidden="true" className="text-jade size-4 shrink-0" />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-jade-deep text-[0.8rem] transition-colors"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock aria-hidden="true" className="text-jade mt-0.5 size-4 shrink-0" />
                <span className="leading-6">
                  {siteConfig.hours.map((hour) => (
                    <span key={hour.days} className="block">
                      {hour.days}: {hour.time}
                    </span>
                  ))}
                </span>
              </li>
            </ul>
          </div>
        </Container>

        <div className="border-ink/8 border-t">
          <Container className="flex flex-col items-center justify-between gap-3 py-5 pb-24 text-center md:flex-row md:pb-5 md:text-start">
            <p className="text-[0.72rem] text-muted-foreground">
              © {year} {siteConfig.name} · {siteConfig.legal.entity}
            </p>
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-jade-deep text-[0.72rem] text-muted-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </div>
      </div>

      <BackToTop className="fixed end-4 bottom-[5.4rem] z-40 md:bottom-6" />
    </footer>
  );
}
