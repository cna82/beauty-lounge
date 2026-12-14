import Link from "next/link";
import { ArrowUpLeft, CalendarCheck, Clock } from "lucide-react";
import { articles, formatArticleDate } from "@/config/blog";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Container, Section, SectionHeading } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { PlaceholderArt, type ArtTone } from "@/components/site/decor";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "مجله",
  description:
    "مجلهٔ بیوتی لانژ؛ مطالب آرام و کاربردی دربارهٔ مراقبت پوست، لیزر، فیسیال و انتخاب مسیر زیبایی. اطلاعات عمومی، بدون جایگزینی مشاورهٔ پزشکی.",
  path: "/blog",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "مجله", href: "/blog" },
];

const tones: Record<string, ArtTone> = {
  skin: "sage",
  laser: "cool",
  facial: "rose",
  hair: "sage",
  slimming: "warm",
};

export default function BlogPage() {
  const [featured, ...rest] = articles;

  return (
    <>
      <PageHero
        eyebrow="مجله"
        title={
          <>
            خواندنی‌های
            <span className="text-jade"> آرام </span>
            برای مراقبت بهتر
          </>
        }
        lead="اینجا به‌جای وعده‌های بزرگ، دربارهٔ اصول مراقبت، انتظارات واقع‌بینانه و انتخاب آگاهانه می‌نویسیم."
        crumbs={crumbs}
        actions={
          <ButtonLink href="/booking">
            <CalendarCheck aria-hidden="true" className="size-4" />
            رزرو مشاوره
          </ButtonLink>
        }
      />

      <Section tone="cream">
        <Container>
          {featured ? (
            <Reveal>
              <Link
                href={`/blog/${featured.slug}`}
                className="card-soft card-lift group grid overflow-hidden rounded-[1.7rem] lg:grid-cols-[1.05fr_0.95fr]"
              >
                <span className="relative block min-h-64 lg:min-h-[24rem]">
                  <PlaceholderArt tone={tones[featured.category] ?? "sage"} dense />
                  <span className="absolute start-4 top-4 z-2">
                    <span className="chip bg-paper/90">{featured.categoryLabel}</span>
                  </span>
                  <span className="absolute end-4 bottom-4 z-2">
                    <span className="chip chip-gold">تازه‌ترین مطلب</span>
                  </span>
                </span>
                <span className="flex flex-col justify-center gap-4 p-7 md:p-10">
                  <span className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">
                    {formatArticleDate(featured.publishedAt)}
                    <span aria-hidden="true">·</span>
                    <Clock aria-hidden="true" className="size-3.5" />
                    {featured.readingMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
                  </span>
                  <span className="display text-jade-deep group-hover:text-jade text-[clamp(1.4rem,2.6vw,2.1rem)] leading-[1.5] transition-colors">
                    {featured.title}
                  </span>
                  <span className="text-[0.86rem] leading-8 text-muted-foreground">
                    {featured.excerpt}
                  </span>
                  <span className="text-jade mt-1 inline-flex items-center gap-1.5 text-[0.8rem] font-semibold">
                    خواندن مطلب
                    <ArrowUpLeft
                      aria-hidden="true"
                      className="size-4 transition-transform group-hover:-translate-x-1"
                    />
                  </span>
                </span>
              </Link>
            </Reveal>
          ) : null}

          <div className="mt-14">
            <SectionHeading eyebrow="آرشیو" title="همهٔ مطالب" />
          </div>

          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((article, index) => (
              <Reveal as="li" key={article.slug} delay={index * 70}>
                <Link
                  href={`/blog/${article.slug}`}
                  className="card-soft card-lift group flex h-full flex-col overflow-hidden rounded-[1.4rem]"
                >
                  <span className="relative block aspect-[16/10]">
                    <PlaceholderArt tone={tones[article.category] ?? "sage"} />
                    <span className="absolute start-3 top-3 z-2">
                      <span className="chip bg-paper/85">{article.categoryLabel}</span>
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col gap-2.5 p-5">
                    <span className="flex items-center gap-2 text-[0.66rem] text-muted-foreground">
                      {formatArticleDate(article.publishedAt)}
                      <span aria-hidden="true">·</span>
                      {article.readingMinutes.toLocaleString("fa-IR")} دقیقه
                    </span>
                    <span className="display text-jade-deep group-hover:text-jade text-[1.02rem] leading-7 transition-colors">
                      {article.title}
                    </span>
                    <span className="line-clamp-3 text-[0.78rem] leading-7 text-muted-foreground">
                      {article.excerpt}
                    </span>
                    <span className="text-jade mt-auto flex items-center gap-1.5 pt-2 text-[0.76rem] font-semibold">
                      ادامهٔ مطلب
                      <ArrowUpLeft aria-hidden="true" className="size-3.5" />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>

          <p className="border-ink/8 bg-paper/60 mt-8 rounded-xl border px-4 py-3 text-[0.72rem] leading-6 text-muted-foreground">
            مطالب مجله اطلاعات عمومی‌اند و جای مشاورهٔ پزشکی را نمی‌گیرند. برای تصمیم دربارهٔ درمان،
            با متخصص مربوطه گفت‌وگو کنید.
          </p>
        </Container>
      </Section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "مجلهٔ بیوتی لانژ",
          blogPost: articles.map((article) => ({
            "@type": "BlogPosting",
            headline: article.title,
            url: `https://beautylounge.ir/blog/${article.slug}`,
            datePublished: article.publishedAt,
          })),
        }}
      />
    </>
  );
}
