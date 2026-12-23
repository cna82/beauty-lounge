import { ArrowLeft, CalendarCheck, Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { aboutStory } from "@/config/content";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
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
import { Botanicals, Sparkle } from "@/components/site/decor";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "درباره ما",
  description:
    "داستان بیوتی لانژ؛ کلینیکی با تمرکز بر آرامش، دقت و صداقت. از مشاورهٔ اولیه تا پیگیری پس از جلسه، مسیر مراقبت را با شما طراحی می‌کنیم.",
  path: "/about",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "درباره ما", href: "/about" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={aboutStory.eyebrow}
        title={
          <>
            جایی برای
            <span className="text-jade"> نفس کشیدنِ </span>
            پوست
          </>
        }
        lead={aboutStory.lead}
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href="/booking">
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو مشاوره
            </ButtonLink>
            <ButtonLink href="/team" variant="outline">
              آشنایی با تیم
              <ArrowLeft aria-hidden="true" className="size-4" />
            </ButtonLink>
          </>
        }
        aside={
          <div className="relative">
            <MediaFrame
              src={siteConfig.images.clinic}
              alt="فضای کلینیک بیوتی لانژ"
              tone="warm"
              dense
              chip="تصویر نمادین"
              className="aspect-[4/5] w-full arch shadow-[var(--site-shadow-card)]"
            />
            <span className="border-champagne/40 bg-cream absolute -start-4 -bottom-4 flex size-20 flex-col items-center justify-center rounded-full border text-center">
              <Sparkle className="size-4" />
              <span className="text-jade-deep mt-1 text-[0.58rem] leading-4">
                مراقبت
                <br />
                با آرامش
              </span>
            </span>
          </div>
        }
      />

      {/* Story */}
      <Section tone="cream">
        <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="relative">
            <Reveal variant="start">
              <MediaFrame
                src={siteConfig.images.about}
                alt="جزئیات فضای آرام کلینیک"
                tone="sage"
                dense
                chip="فضای کلینیک · تصویر نمادین"
                className="aspect-[4/5] w-full max-w-md arch shadow-[var(--site-shadow-card)]"
              />
            </Reveal>
            <div className="border-ink/8 bg-paper/92 pointer-events-none absolute -end-6 bottom-8 hidden w-52 rounded-2xl border p-4 shadow-[0_24px_48px_-32px_rgba(23,59,49,0.55)] backdrop-blur lg:block">
              <p className="serif text-champagne text-[0.58rem] tracking-[0.26em] uppercase">
                Our promise
              </p>
              <p className="text-jade-deep mt-2 text-[0.78rem] leading-6">
                «اگر درمانی برای شما مناسب نباشد، همان را می‌گوییم.»
              </p>
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="باور ما"
              title="زیبایی، وقتی ماندگار است که با آرامش همراه باشد"
            />
            <div className="mt-6 flex flex-col gap-4">
              {aboutStory.paragraphs.map((paragraph, index) => (
                <Reveal
                  as="p"
                  key={paragraph.slice(0, 20)}
                  delay={index * 60}
                  className="text-ink/78 text-[0.9rem] leading-8"
                >
                  {paragraph}
                </Reveal>
              ))}
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {aboutStory.principles.map((principle, index) => (
                <Reveal
                  as="li"
                  key={principle.title}
                  delay={index * 70}
                  className="border-ink/8 bg-paper/70 rounded-[1.1rem] border p-4"
                >
                  <span className="bg-sage-soft text-jade flex size-6 shrink-0 items-center justify-center rounded-full">
                    <Check aria-hidden="true" className="size-3.5" />
                  </span>
                  <h3 className="display text-jade-deep mt-2 text-[0.88rem]">{principle.title}</h3>
                  <p className="mt-1 text-[0.72rem] leading-6 text-muted-foreground">
                    {principle.text}
                  </p>
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* Mission */}
      <Section tone="jade" className="line-pattern overflow-hidden" tight>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="blob bg-sage/10 absolute -start-20 top-0 size-[22rem] blur-3xl" />
          <Botanicals className="text-cream/25 absolute -end-8 top-0 h-72 w-auto" />
        </div>
        <Container className="relative">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
            <Eyebrow center>
              <span className="text-champagne">ماموریت ما</span>
            </Eyebrow>
            <p className="display text-cream text-[clamp(1.5rem,3.2vw,2.4rem)] leading-[1.65]">
              «{aboutStory.mission}»
            </p>
            <div className="gold-rule w-40" />
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink href="/booking" variant="gold">
                <CalendarCheck aria-hidden="true" className="size-4" />
                رزرو نوبت
              </ButtonLink>
              <ButtonLink href="/contact" variant="light">
                گفت‌وگو با ما
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>

      {/* Values */}
      <Section tone="paper">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="ارزش‌های ما"
            title="چهار اصل ساده، در هر جلسه"
            lead="این اصول، چیزی است که تجربهٔ بیوتی لانژ را می‌سازد."
            className="mx-auto"
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {aboutStory.values.map((value, index) => (
              <Reveal
                as="li"
                key={value.title}
                delay={index * 70}
                className="card-soft card-lift flex flex-col gap-3 rounded-[1.3rem] p-6"
              >
                <span className="bg-sage-soft text-jade-deep flex size-10 items-center justify-center rounded-full">
                  <Sparkle className="size-4" />
                </span>
                <h3 className="display text-jade-deep text-[1rem]">{value.title}</h3>
                <p className="text-[0.78rem] leading-7 text-muted-foreground">{value.text}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Standards + spaces */}
      <Section tone="sage" tight>
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="استانداردهای ما"
              title="ایمنی و شفافیت، قابل‌سنجش"
              lead="این‌ها تعهدهای روزمره‌اند؛ نه شعار."
            />
            <ul className="mt-7 flex flex-col gap-3">
              {aboutStory.standards.map((standard, index) => (
                <Reveal
                  as="li"
                  key={standard}
                  delay={index * 50}
                  className="border-ink/8 bg-paper/55 flex items-start gap-3 rounded-xl border px-4 py-3"
                >
                  <span className="bg-jade/10 text-jade mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                    <Check aria-hidden="true" className="size-3" />
                  </span>
                  <span className="text-ink/75 text-[0.8rem] leading-7">{standard}</span>
                </Reveal>
              ))}
            </ul>
          </div>

          <div>
            <SectionHeading eyebrow="فضاها" title="مسیری که در آن قدم می‌زنید" />
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {aboutStory.spaces.map((space, index) => (
                <Reveal as="li" key={space.title} delay={index * 60}>
                  <article className="card-soft overflow-hidden rounded-[1.2rem]">
                    <MediaFrame
                      src={null}
                      alt={`فضای ${space.title} — تصویرسازی نمادین`}
                      tone={space.tone}
                      className="aspect-[4/3] w-full"
                    />
                    <div className="p-4">
                      <h3 className="display text-jade-deep text-[0.92rem]">{space.title}</h3>
                      <p className="mt-1 text-[0.72rem] leading-6 text-muted-foreground">
                        {space.text}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
