import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarCheck, Check, Clock, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  categoryLabel,
  getServiceBySlug,
  serviceDisclaimer,
  services,
  type ServiceRecord,
} from "@/config/services";
import { pageMetadata } from "@/lib/site-seo";
import { getPublicServiceMeta } from "@/lib/site-api";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/site-jsonld";
import {
  ButtonLink,
  Container,
  Eyebrow,
  Section,
  SectionHeading,
} from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { MediaFrame } from "@/components/site/media-frame";
import { ServiceCard } from "@/components/site/service-card";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { JsonLd } from "@/components/site/json-ld";
import { Sparkle } from "@/components/site/decor";

export const instant = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    return pageMetadata({
      title: "خدمت یافت نشد",
      description: "این خدمت در بیوتی لانژ یافت نشد.",
      path: `/services/${slug}`,
    });
  }

  return pageMetadata({
    title: service.seo.title,
    description: service.seo.description,
    path: `/services/${service.slug}`,
  });
}

function relatedTo(service: ServiceRecord): ServiceRecord[] {
  return services
    .filter((item) => item.slug !== service.slug)
    .sort((a, b) => {
      const score = (item: ServiceRecord) =>
        (item.category === service.category ? 2 : 0) + (item.featured ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 3);
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) notFound();

  const meta = await getPublicServiceMeta();
  const livePrice = meta[service.slug]?.priceLabel ?? null;
  const related = relatedTo(service);

  const crumbs = [
    { name: "خانه", href: "/" },
    { name: "خدمات", href: "/services" },
    { name: service.title, href: `/services/${service.slug}` },
  ];

  return (
    <>
      <PageHero
        eyebrow={`لاین ${categoryLabel(service.category)}`}
        title={service.title}
        lead={service.subtitle}
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href="/booking">
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو این خدمت
            </ButtonLink>
            <a href={`tel:${siteConfig.contact.phone}`} className="btn btn-outline">
              <Phone aria-hidden="true" className="size-4" />
              مشاورهٔ تلفنی
            </a>
          </>
        }
        aside={
          <div className="card-soft rounded-[1.4rem] p-5">
            <Eyebrow>در یک نگاه</Eyebrow>
            <dl className="mt-4 flex flex-col gap-3 text-[0.78rem]">
              <div className="border-ink/8 flex items-start justify-between gap-4 border-b pb-3">
                <dt className="text-muted-foreground">مدت جلسه</dt>
                <dd className="text-jade-deep text-end font-medium">{service.duration}</dd>
              </div>
              <div className="border-ink/8 flex items-start justify-between gap-4 border-b pb-3">
                <dt className="text-muted-foreground">دورهٔ پیشنهادی</dt>
                <dd className="text-jade-deep text-end font-medium">{service.sessions}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted-foreground">تعرفه</dt>
                <dd className="text-jade-deep text-end font-medium">
                  {livePrice ?? "پس از مشاوره"}
                </dd>
              </div>
            </dl>
          </div>
        }
      />

      <Section tone="paper">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)] lg:gap-14">
          <article>
            <Reveal>
              <MediaFrame
                src={null}
                alt={`تصویرسازی نمادین برای ${service.title}`}
                tone={
                  service.category === "laser"
                    ? "cool"
                    : service.category === "slimming"
                      ? "warm"
                      : "sage"
                }
                chip="تصویرسازی نمادین"
                dense
                className="aspect-[16/9] w-full rounded-[1.5rem]"
              />
            </Reveal>

            <div className="mt-9 flex flex-col gap-4">
              {service.intro.map((paragraph, index) => (
                <Reveal
                  as="p"
                  key={paragraph.slice(0, 24)}
                  delay={index * 60}
                  className="text-ink/78 text-[0.92rem] leading-8"
                >
                  {paragraph}
                </Reveal>
              ))}
            </div>

            {/* Benefits */}
            <div className="mt-12">
              <SectionHeading eyebrow="چرا این مسیر" title="آنچه این خدمت برای شما انجام می‌دهد" />
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {service.benefits.map((benefit, index) => (
                  <Reveal
                    as="li"
                    key={benefit.title}
                    delay={index * 60}
                    className="border-ink/8 bg-cream/60 rounded-[1.2rem] border p-5"
                  >
                    <span className="bg-sage-soft text-jade-deep flex size-8 items-center justify-center rounded-full">
                      <Sparkles aria-hidden="true" className="size-4" />
                    </span>
                    <h3 className="display text-jade-deep mt-3 text-[0.95rem]">{benefit.title}</h3>
                    <p className="mt-1.5 text-[0.78rem] leading-7 text-muted-foreground">
                      {benefit.text}
                    </p>
                  </Reveal>
                ))}
              </ul>
            </div>

            {/* Steps */}
            <div className="mt-12">
              <SectionHeading eyebrow="روند جلسه" title="قدم‌به‌قدم، با آرامش" />
              <ol className="border-ink/10 relative mt-7 flex flex-col gap-6 border-s ps-6">
                {service.steps.map((step, index) => (
                  <Reveal as="li" key={step.title} delay={index * 60} className="relative">
                    <span className="border-champagne/40 bg-cream absolute -start-[2.05rem] top-0.5 flex size-8 items-center justify-center rounded-full border">
                      <span className="number-badge text-jade-deep text-[0.8rem]">
                        {(index + 1).toLocaleString("fa-IR", { useGrouping: false })}
                      </span>
                    </span>
                    <h3 className="text-jade-deep text-[0.88rem] font-semibold">{step.title}</h3>
                    <p className="mt-1 text-[0.8rem] leading-7 text-muted-foreground">
                      {step.text}
                    </p>
                  </Reveal>
                ))}
              </ol>
            </div>

            {/* Suitable / aftercare */}
            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              <Reveal className="border-ink/8 bg-cream/70 rounded-[1.2rem] border p-5">
                <h3 className="display text-jade-deep flex items-center gap-2 text-[0.98rem]">
                  <Check aria-hidden="true" className="text-jade size-4" />
                  برای چه کسانی مناسب است
                </h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {service.suitable.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[0.78rem] leading-7 text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-champagne mt-2.5 size-1.5 shrink-0 rounded-full"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={80} className="border-ink/8 bg-cream/70 rounded-[1.2rem] border p-5">
                <h3 className="display text-jade-deep flex items-center gap-2 text-[0.98rem]">
                  <ShieldCheck aria-hidden="true" className="text-jade size-4" />
                  مراقبت‌های بعد از جلسه
                </h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {service.aftercare.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[0.78rem] leading-7 text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-champagne mt-2.5 size-1.5 shrink-0 rounded-full"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <p className="border-ink/8 mt-6 rounded-xl border bg-muted/50 px-4 py-3 text-[0.72rem] leading-6 text-muted-foreground">
              {serviceDisclaimer}
            </p>
          </article>

          {/* Sticky booking card */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card-soft rounded-[1.5rem] p-6">
              <span className="chip chip-gold">{categoryLabel(service.category)}</span>
              <h2 className="display text-jade-deep mt-4 text-[1.2rem] leading-8">
                آمادهٔ شروع این مسیر هستید؟
              </h2>
              <p className="mt-2 text-[0.78rem] leading-7 text-muted-foreground">
                برای این خدمت، جلسهٔ مشاورهٔ کوتاه پیش از رزرو پیشنهاد می‌شود تا برنامه با شرایط شما
                هماهنگ شود.
              </p>

              <dl className="border-ink/8 mt-5 flex flex-col gap-2.5 border-y py-4 text-[0.76rem]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock aria-hidden="true" className="text-jade size-3.5" />
                    مدت جلسه
                  </dt>
                  <dd className="text-jade-deep font-medium">{service.duration}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Sparkle aria-hidden="true" className="text-jade size-3.5" />
                    دورهٔ پیشنهادی
                  </dt>
                  <dd className="text-jade-deep text-end font-medium">{service.sessions}</dd>
                </div>
              </dl>

              <div className="bg-sage-soft/50 mt-4 rounded-xl px-4 py-3">
                <p className="flex items-center justify-between gap-2 text-[0.76rem]">
                  <span className="text-muted-foreground">تعرفه</span>
                  <span className="text-jade-deep font-semibold">
                    {livePrice ? `از ${livePrice}` : "پس از مشاوره"}
                  </span>
                </p>
                <p className="mt-1.5 text-[0.68rem] leading-5 text-muted-foreground">
                  {service.priceNote}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <ButtonLink href="/booking" className="w-full">
                  <CalendarCheck aria-hidden="true" className="size-4" />
                  رزرو نوبت
                </ButtonLink>
                <a href={`tel:${siteConfig.contact.phone}`} className="btn btn-outline w-full">
                  <Phone aria-hidden="true" className="size-4" />
                  تماس و مشاوره
                </a>
              </div>

              <p className="mt-4 text-[0.68rem] leading-5 text-muted-foreground/85">
                تعرفهٔ نهایی پس از بررسی شرایط و تعداد جلسات، به‌صورت شفاف اعلام می‌شود.
              </p>
            </div>
          </aside>
        </Container>
      </Section>

      <Section tone="cream" tight>
        <Container className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="سؤالات این خدمت"
              title="پیش از رزرو، شفاف بدانید"
              lead="پاسخ‌ها عمومی‌اند؛ شرایط شما در مشاوره بررسی می‌شود."
            />
            <Reveal delay={140}>
              <ButtonLink href="/faq" variant="outline" size="sm" className="mt-6">
                همهٔ سؤالات
                <ArrowLeft aria-hidden="true" className="size-4" />
              </ButtonLink>
            </Reveal>
          </div>
          <Reveal variant="end">
            <FaqAccordion items={service.faq} initialOpen={0} />
          </Reveal>
        </Container>
      </Section>

      <Section tone="paper" tight>
        <Container>
          <SectionHeading eyebrow="مسیرهای مرتبط" title="شاید این‌ها هم برای شما مناسب باشد" />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <Reveal as="li" key={item.slug} delay={index * 70} className="h-full">
                <ServiceCard service={item} />
              </Reveal>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/services" variant="outline">
              همهٔ خدمات
              <ArrowLeft aria-hidden="true" className="size-4" />
            </ButtonLink>
            <Link
              href="/booking"
              className="link-arrow text-jade inline-flex items-center gap-1.5 text-[0.82rem] font-semibold"
            >
              رزرو مشاورهٔ اختصاصی
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </Container>
      </Section>

      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd data={faqJsonLd(service.faq)} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
