import Link from "next/link";
import { ArrowLeft, CalendarCheck, Check, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  serviceCategories,
  serviceDisclaimer,
  servicesByCategory,
  type ServiceCategoryKey,
} from "@/config/services";
import { pageMetadata } from "@/lib/site-seo";
import { ButtonLink, Container, Section, SectionHeading } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { Sparkle } from "@/components/site/decor";
import { ServiceCard } from "@/components/site/service-card";
import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";

export const metadata = pageMetadata({
  title: "خدمات",
  description:
    "خدمات بیوتی لانژ: لیزر موهای زائد، جوان‌سازی و شفافیت پوست، هیدرودرمی، مشاورهٔ تزریقات، مراقبت از مو و کانتورینگ بدن. برنامهٔ اختصاصی پس از مشاوره.",
  path: "/services",
});

const categoryIcons: Record<ServiceCategoryKey, string> = {
  skin: "پوست",
  hair: "مو",
  laser: "لیزر",
  facial: "فیسیال",
  slimming: "لاغری",
};

export default function ServicesPage() {
  const crumbs = [
    { name: "خانه", href: "/" },
    { name: "خدمات", href: "/services" },
  ];

  return (
    <>
      <PageHero
        eyebrow="خدمات"
        title={
          <>
            خدماتی که با
            <span className="text-jade"> شما </span>
            طراحی می‌شوند
          </>
        }
        lead="از لیزر و مراقبت پوست تا فیسیال، مو و لاغری موضعی؛ هر مسیر با یک ارزیابی دقیق شروع می‌شود و با پیگیری ادامه پیدا می‌کند."
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href="/booking">
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو مشاوره
            </ButtonLink>
            <a href={`tel:${siteConfig.contact.phone}`} className="btn btn-outline">
              <Phone aria-hidden="true" className="size-4" />
              تماس با کلینیک
            </a>
          </>
        }
        aside={
          <div className="card-soft rounded-[1.4rem] p-5">
            <p className="serif text-champagne text-[0.6rem] tracking-[0.28em] uppercase">
              Our approach
            </p>
            <p className="display text-jade-deep mt-3 text-[1.05rem] leading-7">
              اول تشخیص، بعد انتخاب؛ همیشه با توضیح شفاف.
            </p>
            <ul className="mt-4 flex flex-col gap-2 text-[0.76rem] text-muted-foreground">
              {[
                "مشاورهٔ کوتاه پیش از رزرو",
                "برنامهٔ متناسب با پوست و سبک زندگی",
                "پیگیری پس از جلسه",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check aria-hidden="true" className="text-jade mt-0.5 size-3.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <Section tone="cream" tight>
        <Container>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[0.72rem] font-semibold text-muted-foreground">دسته‌بندی:</span>
            {serviceCategories.map((category) => (
              <Link
                key={category.key}
                href={`#${category.key}`}
                className="chip hover:border-jade/40"
              >
                <Sparkle className="size-3" />
                {category.label}
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {serviceCategories.map((category, categoryIndex) => {
        const items = servicesByCategory(category.key);
        if (items.length === 0) return null;

        return (
          <Section
            key={category.key}
            id={category.key}
            tone={categoryIndex % 2 === 0 ? "paper" : "cream"}
            tight
            className="scroll-mt-28"
          >
            <Container>
              <div className="border-ink/8 flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-end">
                <SectionHeading
                  eyebrow={`لاین ${categoryIcons[category.key]}`}
                  title={category.label}
                  lead={category.description}
                  className="max-w-xl"
                />
                <Reveal variant="end" className="text-[0.72rem] text-muted-foreground">
                  {items.length.toLocaleString("fa-IR")} خدمت در این دسته
                </Reveal>
              </div>

              <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((service, index) => (
                  <Reveal as="li" key={service.slug} delay={index * 70} className="h-full">
                    <ServiceCard service={service} />
                  </Reveal>
                ))}
              </ul>
            </Container>
          </Section>
        );
      })}

      <Section tone="sage" tight>
        <Container>
          <Reveal className="card-soft relative overflow-hidden rounded-[1.6rem] p-7 md:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="blob bg-champagne-soft/40 absolute -end-10 -top-14 size-56 blur-3xl" />
            </div>
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <h2 className="display text-jade-deep text-[1.4rem] leading-8">
                  مطمئن نیستید از کجا شروع کنید؟
                </h2>
                <p className="mt-2 text-[0.83rem] leading-7 text-muted-foreground">
                  یک گفت‌وگوی کوتاه، مسیر را روشن می‌کند. ما گزینه‌ها را با محدودیت‌ها و
                  مراقبت‌هایشان توضیح می‌دهیم تا انتخاب نهایی با شما باشد.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <ButtonLink href="/booking">
                  <CalendarCheck aria-hidden="true" className="size-4" />
                  رزرو مشاوره
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline">
                  پرسیدن سؤال
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </ButtonLink>
              </div>
            </div>
          </Reveal>
          <p className="mt-6 text-[0.72rem] leading-6 text-muted-foreground/85">
            {serviceDisclaimer}
          </p>
        </Container>
      </Section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "خدمات بیوتی لانژ",
          itemListElement: serviceCategories.flatMap((category) =>
            servicesByCategory(category.key).map((service, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: service.title,
              url: `https://beautylounge.ir/services/${service.slug}`,
            })),
          ),
        }}
      />
    </>
  );
}
