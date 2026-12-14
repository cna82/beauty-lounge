import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { faq } from "@/config/content";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Container, Section, SectionHeading } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { Botanicals } from "@/components/site/decor";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "سؤالات پرتکرار",
  description:
    "پاسخ سؤالات پرتکرار دربارهٔ رزرو، تعرفه، مناسب‌بودن خدمات، تعداد جلسات و مراقبت‌های بیوتی لانژ. اگر پاسخ‌تان را پیدا نکردید، با ما تماس بگیرید.",
  path: "/faq",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "سؤالات پرتکرار", href: "/faq" },
];

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="سؤالات پرتکرار"
        title={
          <>
            شفاف بپرسید،
            <span className="text-jade"> آرام انتخاب کنید</span>
          </>
        }
        lead="پاسخ‌های زیر عمومی و برای آشنایی اولیه‌اند. شرایط هر فرد در مشاورهٔ اختصاصی بررسی می‌شود."
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href="/contact">
              <MessageCircle aria-hidden="true" className="size-4" />
              پرسیدن سؤال
            </ButtonLink>
            <ButtonLink href="/booking" variant="outline">
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو مشاوره
            </ButtonLink>
          </>
        }
      />

      <Section tone="cream">
        <Container className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="پاسخ‌های کوتاه"
              title="چیزهایی که بیشتر پرسیده می‌شود"
              lead="اگر پاسخ سؤال‌تان اینجا نبود، یک پیام کوتاه کافی است؛ در ساعات کاری پاسخ می‌دهیم."
            />
            <Reveal delay={120}>
              <div className="mt-6 flex flex-col gap-2.5">
                <ButtonLink href="/contact" variant="outline" size="sm">
                  <MessageCircle aria-hidden="true" className="size-4" />
                  فرم تماس
                </ButtonLink>
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  className="btn btn-ghost btn-sm justify-start"
                >
                  <Phone aria-hidden="true" className="size-4" />
                  <span dir="ltr" className="font-mono text-[0.8rem]">
                    {siteConfig.contact.phoneDisplay}
                  </span>
                </a>
              </div>
            </Reveal>
          </div>
          <Reveal variant="end">
            <FaqAccordion items={faq} initialOpen={0} />
          </Reveal>
        </Container>
      </Section>

      <Section tone="jade" tight className="line-pattern overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Botanicals className="text-cream/20 absolute -end-10 top-0 h-64 w-auto" />
        </div>
        <Container className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="display text-cream text-[1.6rem] leading-8">سؤال دیگری دارید؟</h2>
            <p className="text-cream/70 mt-2 text-[0.84rem] leading-7">
              سؤال شما ممکن است سؤال دیگری هم باشد. بپرسید تا صادقانه و بدون اصطلاحات پیچیده پاسخ
              بدهیم.
            </p>
          </div>
          <ButtonLink href="/contact" variant="gold">
            <MessageCircle aria-hidden="true" className="size-4" />
            گفت‌وگو با ما
          </ButtonLink>
        </Container>
      </Section>

      <JsonLd data={faqJsonLd(faq)} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
