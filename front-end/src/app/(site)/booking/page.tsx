import { CalendarCheck, Clock, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { bookingNotes } from "@/config/booking";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Container, Section } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { BookingForm } from "@/features/site-forms/components/booking-form";
import { JsonLd } from "@/components/site/json-ld";
import { Botanicals } from "@/components/site/decor";

export const metadata = pageMetadata({
  title: "رزرو نوبت",
  description:
    "رزرو نوبت آنلاین در بیوتی لانژ؛ انتخاب خدمت، تاریخ شمسی و ساعت پیشنهادی. درخواست شما پس از تماس تأیید می‌شود.",
  path: "/booking",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "رزرو نوبت", href: "/booking" },
];

export default function BookingPage() {
  return (
    <>
      <PageHero
        eyebrow="رزرو نوبت"
        title={
          <>
            اولین قدم را
            <span className="text-jade"> آرام </span>
            بردارید
          </>
        }
        lead="خدمت، روز و ساعت پیشنهادی خود را انتخاب کنید. همکاران ما برای تأیید زمان و هماهنگی نهایی تماس می‌گیرند."
        crumbs={crumbs}
        aside={
          <div className="card-soft rounded-[1.4rem] p-5">
            <p className="serif text-champagne text-[0.6rem] tracking-[0.28em] uppercase">
              Before you book
            </p>
            <ul className="mt-3 flex flex-col gap-2.5 text-[0.74rem] leading-6 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Clock aria-hidden="true" className="text-jade mt-0.5 size-3.5 shrink-0" />
                درخواست شما نوبت قطعی نیست؛ با تماس تأیید می‌شود.
              </li>
              <li className="flex items-start gap-2">
                <Sparkles aria-hidden="true" className="text-jade mt-0.5 size-3.5 shrink-0" />
                برای برخی خدمات، مشاورهٔ کوتاه پیش از جلسه توصیه می‌شود.
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck aria-hidden="true" className="text-jade mt-0.5 size-3.5 shrink-0" />
                اطلاعات شما فقط برای هماهنگی نوبت استفاده می‌شود.
              </li>
            </ul>
          </div>
        }
      />

      <Section tone="cream">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
          <Reveal>
            <BookingForm />
          </Reveal>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
            <Reveal variant="end" className="card-soft rounded-[1.4rem] p-6">
              <h2 className="display text-jade-deep text-[1.1rem]">چرا رزرو آنلاین؟</h2>
              <ul className="mt-4 flex flex-col gap-3">
                {[
                  {
                    icon: CalendarCheck,
                    title: "زمان دلخواه شما",
                    text: "انتخاب روز و ساعت پیشنهادی از تقویم شمسی.",
                  },
                  {
                    icon: Clock,
                    title: "هماهنگی سریع",
                    text: "درخواست شما در ساعات کاری بررسی و تأیید می‌شود.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "بدون فشار و عجله",
                    text: "اگر زمان مناسب نبود، با هم زمان دیگری انتخاب می‌کنیم.",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="bg-sage-soft text-jade-deep mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full">
                      <item.icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-jade-deep text-[0.8rem] font-semibold">
                        {item.title}
                      </span>
                      <span className="text-[0.72rem] leading-6 text-muted-foreground">
                        {item.text}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal
              variant="end"
              delay={100}
              className="border-ink/8 bg-paper/60 rounded-[1.4rem] border p-6"
            >
              <h3 className="text-jade-deep text-[0.8rem] font-semibold">نکته‌های مهم</h3>
              <ul className="mt-3 flex flex-col gap-2.5">
                {bookingNotes.map((note) => (
                  <li
                    key={note}
                    className="flex items-start gap-2 text-[0.74rem] leading-6 text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="bg-champagne mt-2.5 size-1.5 shrink-0 rounded-full"
                    />
                    {note}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal
              variant="end"
              delay={160}
              className="border-jade/20 bg-sage-soft/45 rounded-[1.4rem] border p-6"
            >
              <h3 className="display text-jade-deep text-[0.95rem]">
                ترجیح می‌دهید تلفنی صحبت کنیم؟
              </h3>
              <p className="mt-1 text-[0.74rem] leading-6 text-muted-foreground">
                در ساعات کاری، همکاران ما پاسخ می‌دهند و می‌توانند زمان مناسب را با شما هماهنگ کنند.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <ButtonLink href={`tel:${siteConfig.contact.phone}`} variant="outline" size="sm">
                  <Phone aria-hidden="true" className="size-4" />
                  <span dir="ltr" className="font-mono text-[0.78rem]">
                    {siteConfig.contact.phoneDisplay}
                  </span>
                </ButtonLink>
                <ButtonLink href="/contact" variant="ghost" size="sm">
                  فرم تماس
                </ButtonLink>
              </div>
            </Reveal>
          </aside>
        </Container>
      </Section>

      <section aria-hidden="true" className="bg-sage relative overflow-hidden pb-3">
        <Botanicals className="text-jade/25 mx-auto h-20 w-auto" />
      </section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
