import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarCheck, Clock, Sparkles } from "lucide-react";
import {
  articles,
  formatArticleDate,
  getArticleBySlug,
  relatedArticles,
  type ArticleBlock,
} from "@/config/blog";
import { getServiceBySlug } from "@/config/services";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/site-seo";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Container, Section, SectionHeading } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { JsonLd } from "@/components/site/json-ld";
import { PlaceholderArt, type ArtTone } from "@/components/site/decor";

export const instant = false;

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return pageMetadata({
      title: "مطلب یافت نشد",
      description: "این مطلب در مجلهٔ بیوتی لانژ یافت نشد.",
      path: `/blog/${slug}`,
    });
  }

  return pageMetadata({
    title: article.seo.title,
    description: article.seo.description,
    path: `/blog/${article.slug}`,
    type: "article",
    publishedTime: article.publishedAt,
  });
}

const tones: Record<string, ArtTone> = {
  skin: "sage",
  laser: "cool",
  facial: "rose",
  hair: "sage",
  slimming: "warm",
};

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 className="display text-jade-deep mt-10 text-[1.3rem] leading-9 md:text-[1.45rem]">
          {block.text}
        </h2>
      );
    case "p":
      return <p className="text-ink/78 mt-4 text-[0.9rem] leading-9">{block.text}</p>;
    case "ul":
      return (
        <ul className="mt-4 flex flex-col gap-2.5">
          {block.items.map((item) => (
            <li
              key={item}
              className="text-ink/78 flex items-start gap-2.5 text-[0.88rem] leading-8"
            >
              <span
                aria-hidden="true"
                className="bg-champagne mt-3 size-1.5 shrink-0 rounded-full"
              />
              {item}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-4 flex flex-col gap-2.5">
          {block.items.map((item, index) => (
            <li key={item} className="text-ink/78 flex items-start gap-3 text-[0.88rem] leading-8">
              <span className="number-badge bg-sage-soft text-jade-deep mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[0.72rem]">
                {(index + 1).toLocaleString("fa-IR", { useGrouping: false })}
              </span>
              {item}
            </li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote className="border-champagne bg-cream/60 mt-7 border-s-2 px-5 py-4">
          <p className="display text-jade-deep text-[1.02rem] leading-8">«{block.text}»</p>
        </blockquote>
      );
    case "note":
      return (
        <p className="border-ink/8 mt-6 rounded-xl border bg-muted/45 px-4 py-3 text-[0.74rem] leading-6 text-muted-foreground">
          {block.text}
        </p>
      );
    default:
      return null;
  }
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) notFound();

  const related = relatedArticles(article, 2);
  const services = article.relatedServices
    .map((serviceSlug) => getServiceBySlug(serviceSlug))
    .filter((service): service is NonNullable<typeof service> => Boolean(service));

  const crumbs = [
    { name: "خانه", href: "/" },
    { name: "مجله", href: "/blog" },
    { name: article.title, href: `/blog/${article.slug}` },
  ];

  return (
    <>
      <PageHero
        eyebrow={article.categoryLabel}
        title={article.title}
        lead={article.excerpt}
        crumbs={crumbs}
        size="lg"
      />

      <Section tone="cream">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.8fr)] lg:gap-14">
          <article>
            <Reveal>
              <div className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem]">
                <PlaceholderArt tone={tones[article.category] ?? "sage"} dense />
                <span className="media-chip">تصویرسازی نمادین</span>
              </div>
            </Reveal>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.72rem] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CalendarCheck aria-hidden="true" className="text-jade size-3.5" />
                {formatArticleDate(article.publishedAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock aria-hidden="true" className="text-jade size-3.5" />
                {article.readingMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
              </span>
              <span>{article.author}</span>
            </div>

            <div className="mt-2">
              {article.blocks.map((block, index) => (
                <Block key={`${block.type}-${index}`} block={block} />
              ))}
            </div>

            <div className="border-ink/8 mt-10 flex flex-wrap items-center gap-3 border-t pt-6">
              <ButtonLink href="/booking" size="sm">
                <CalendarCheck aria-hidden="true" className="size-4" />
                رزرو مشاوره
              </ButtonLink>
              <Link
                href="/blog"
                className="link-arrow text-jade inline-flex items-center gap-1.5 text-[0.8rem] font-semibold"
              >
                بازگشت به مجله
                <ArrowLeft aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </article>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
            {services.length > 0 ? (
              <Reveal variant="end" className="card-soft rounded-[1.4rem] p-5">
                <h2 className="text-[0.72rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  خدمات مرتبط
                </h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {services.map((service) => (
                    <li key={service.slug}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="group border-ink/8 bg-cream/50 hover:border-jade/35 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors"
                      >
                        <span className="flex flex-col gap-0.5">
                          <span className="text-jade-deep text-[0.8rem] font-semibold">
                            {service.title}
                          </span>
                          <span className="text-[0.66rem] text-muted-foreground">
                            {service.duration}
                          </span>
                        </span>
                        <ArrowLeft
                          aria-hidden="true"
                          className="text-jade size-4 transition-transform group-hover:-translate-x-0.5"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}

            <Reveal
              variant="end"
              delay={80}
              className="line-pattern bg-jade-deep text-cream rounded-[1.4rem] p-6"
            >
              <Sparkles aria-hidden="true" className="text-champagne size-6" />
              <h2 className="display mt-3 text-[1.05rem] leading-8">
                خواندن کافی نیست؟ با هم صحبت کنیم.
              </h2>
              <p className="text-cream/70 mt-2 text-[0.76rem] leading-7">
                یک مشاورهٔ کوتاه می‌تواند مسیر مناسب پوست یا موی شما را روشن کند.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <ButtonLink href="/booking" variant="gold" size="sm" className="w-full">
                  رزرو مشاوره
                </ButtonLink>
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  className="btn btn-ghost btn-sm text-cream/85 w-full"
                >
                  تماس با کلینیک
                </a>
              </div>
            </Reveal>

            <p className="border-ink/8 bg-paper/60 rounded-xl border px-4 py-3 text-[0.68rem] leading-6 text-muted-foreground">
              این مطلب اطلاعات عمومی است و جای مشاورهٔ پزشکی را نمی‌گیرد.
            </p>
          </aside>
        </Container>
      </Section>

      <Section tone="paper" tight>
        <Container>
          <SectionHeading eyebrow="ادامهٔ خواندن" title="مطالب مرتبط" />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/blog/${item.slug}`}
                  className="card-soft card-lift group flex items-center gap-4 overflow-hidden rounded-[1.3rem] p-4"
                >
                  <span className="relative block size-24 shrink-0 overflow-hidden rounded-xl">
                    <PlaceholderArt tone={tones[item.category] ?? "sage"} />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-champagne text-[0.66rem]">{item.categoryLabel}</span>
                    <span className="display text-jade-deep group-hover:text-jade text-[0.95rem] leading-7 transition-colors">
                      {item.title}
                    </span>
                    <span className="text-[0.68rem] text-muted-foreground">
                      {formatArticleDate(item.publishedAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <JsonLd data={articleJsonLd(article)} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
