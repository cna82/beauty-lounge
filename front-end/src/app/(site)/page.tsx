import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpLeft,
  CalendarCheck,
  Check,
  Clock,
  Compass,
  Heart,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { featuredServices, serviceDisclaimer } from "@/config/services";
import {
  faq,
  galleryNote,
  processSteps,
  team,
  teamNote,
  whyUs,
  aboutStory,
} from "@/config/content";
import { articles, formatArticleDate } from "@/config/blog";
import { pageMetadata } from "@/lib/site-seo";
import { faqJsonLd } from "@/lib/site-jsonld";
import {
  ButtonLink,
  Container,
  Eyebrow,
  Section,
  SectionHeading,
} from "@/components/site/primitives";
import { Reveal } from "@/components/site/reveal";
import {
  ArchLine,
  Botanicals,
  HeroArt,
  PlaceholderArt,
  Sparkle,
  type ArtTone,
} from "@/components/site/decor";
import { MediaFrame } from "@/components/site/media-frame";
import { ServiceCard } from "@/components/site/service-card";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { TestimonialsStrip } from "@/components/site/testimonials";
import { BeforeAfter } from "@/components/site/before-after";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "کلینیک پوست، مو و زیبایی",
  description:
    "بیوتی لانژ؛ کلینیک پوست، مو، لیزر، فیسیال و لاغری در تهران. مشاورهٔ اختصاصی، برنامهٔ مراقبت شخصی و محیطی آرام برای تجربه‌ای بدون شتاب.",
  path: "/",
});

const whyIcons = {
  conversation: MessageCircle,
  compass: Compass,
  shield: ShieldCheck,
  hands: Heart,
} as const;

const articleTones: Record<string, ArtTone> = {
  skin: "sage",
  laser: "cool",
  facial: "rose",
  hair: "sage",
  slimming: "warm",
};

export default function HomePage() {
  const homeFaq = faq.slice(0, 5);

  return (
    <>
      {/* ---------------------------------------------------------------- *
       *  Hero
       * ---------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-[radial-gradient(120%_100%_at_85%_0%,var(--site-sage-soft)_0%,var(--site-cream)_46%,var(--site-paper)_100%)] pt-8 pb-16 md:pt-14 md:pb-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="blob bg-sage-soft/60 absolute start-[8%] -top-32 size-[26rem] blur-3xl" />
          <div className="blob bg-champagne-soft/50 absolute end-[-6rem] bottom-[-6rem] size-[22rem] blur-3xl" />
          <svg
            className="text-ink/[0.035] absolute inset-0 h-full w-full"
            aria-hidden="true"
            fill="none"
          >
            <defs>
              <pattern id="hero-grid" width="72" height="72" patternUnits="userSpaceOnUse">
                <path d="M72 0H0v72" stroke="currentColor" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-grid)" />
          </svg>
          <Botanicals className="absolute -end-16 top-24 h-[26rem] w-auto opacity-50 md:h-[34rem]" />
        </div>

        <Container className="relative grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
          <div className="max-w-xl">
            <div className="hero-rise" style={{ "--d": 0 } as React.CSSProperties}>
              <Eyebrow>کلینیک پوست، مو و زیبایی · تهران</Eyebrow>
            </div>

            <h1
              className="hero-rise display text-hero text-jade-deep mt-6"
              style={{ "--d": 1 } as React.CSSProperties}
            >
              آرام بگیر،
              <br />
              <span className="text-jade relative inline-block">
                بدرخش.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 16"
                  className="text-champagne absolute start-0 -bottom-2 h-3 w-[72%]"
                  fill="none"
                >
                  <path
                    d="M3 12C48 5 96 3 146 5c27 1 51 4 71 9"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M40 15c34-4 68-5 102-3"
                    stroke="currentColor"
                    strokeWidth="0.7"
                    opacity="0.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p
              className="hero-rise text-lead text-ink/70 mt-8 max-w-[47ch]"
              style={{ "--d": 2 } as React.CSSProperties}
            >
              {siteConfig.heroLead}
            </p>

            <div
              className="hero-rise mt-9 flex flex-wrap items-center gap-3"
              style={{ "--d": 3 } as React.CSSProperties}
            >
              <ButtonLink href="/booking" size="lg">
                <CalendarCheck aria-hidden="true" className="size-4" />
                رزرو نوبت
              </ButtonLink>
              <ButtonLink href="/services" variant="outline" size="lg">
                آشنایی با خدمات
                <ArrowLeft aria-hidden="true" className="size-4" />
              </ButtonLink>
            </div>

            <div
              className="hero-rise mt-10 grid max-w-md grid-cols-1 gap-3 sm:grid-cols-3"
              style={{ "--d": 4 } as React.CSSProperties}
            >
              {[
                { title: "مشاورهٔ اختصاصی", text: "پیش از هر تصمیم" },
                { title: "مراقبت پیوسته", text: "حتی بعد از جلسه" },
                { title: "محیط آرام", text: "بدون شتاب" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2">
                  <span className="bg-sage-soft text-jade mt-0.5 flex size-5 items-center justify-center rounded-full">
                    <Check aria-hidden="true" className="size-3" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-jade-deep text-[0.78rem] font-semibold">
                      {item.title}
                    </span>
                    <span className="text-[0.68rem] text-muted-foreground">{item.text}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Artwork */}
          <div className="relative mx-auto w-full max-w-[30rem] lg:max-w-[32rem]">
            <div className="hero-rise" style={{ "--d": 2 } as React.CSSProperties}>
              <HeroArt />
            </div>

            <div className="absolute start-0 top-[16%] hidden -translate-x-2 sm:block">
              <div className="float-card border-ink/8 bg-paper/85 flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 shadow-[0_20px_40px_-28px_rgba(23,59,49,0.55)] backdrop-blur-md">
                <span className="bg-champagne-soft flex size-8 items-center justify-center rounded-full text-gold-foreground">
                  <Sparkles aria-hidden="true" className="size-4" />
                </span>
                <span className="flex flex-col">
                  <span className="text-jade-deep text-[0.72rem] font-semibold">سه لاین تخصصی</span>
                  <span className="text-[0.62rem] text-muted-foreground">لیزر · دکتر · لاغری</span>
                </span>
              </div>
            </div>

            <div className="absolute end-0 bottom-[18%] hidden sm:block">
              <div className="float-card-slow border-ink/8 bg-paper/85 flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 shadow-[0_20px_40px_-28px_rgba(23,59,49,0.55)] backdrop-blur-md">
                <span className="bg-sage-soft text-jade-deep flex size-8 items-center justify-center rounded-full">
                  <Clock aria-hidden="true" className="size-4" />
                </span>
                <span className="flex flex-col">
                  <span className="text-jade-deep text-[0.72rem] font-semibold">
                    وقت کافی برای شما
                  </span>
                  <span className="text-[0.62rem] text-muted-foreground">
                    بدون عجله و هم‌پوشانی
                  </span>
                </span>
              </div>
            </div>

            <a
              href="#services"
              className="scroll-hint absolute start-1/2 -bottom-2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[0.6rem] tracking-[0.2em] text-muted-foreground uppercase md:flex"
            >
              <span>کشف کنید</span>
              <svg viewBox="0 0 12 20" aria-hidden="true" className="h-5 w-3" fill="none">
                <path d="M6 1v16M2 13l4 4 4-4" stroke="currentColor" strokeWidth="1" />
              </svg>
            </a>
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------------- *
       *  Marquee
       * ---------------------------------------------------------------- */}
      <div className="marquee border-ink/8 bg-paper/60 border-y py-4" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {featuredServices.map((service) => (
                <span key={`${copy}-${service.slug}`} className="flex items-center gap-7 px-7">
                  <span className="display text-jade-deep/75 text-[1.35rem] whitespace-nowrap">
                    {service.title}
                  </span>
                  <Sparkle className="size-3.5 opacity-70" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------------------------------------------------------------- *
       *  About teaser
       * ---------------------------------------------------------------- */}
      <Section tone="cream">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="start" className="relative mx-auto w-full max-w-md lg:mx-0">
            <MediaFrame
              src={siteConfig.images.about}
              alt="فضای آرام کلینیک بیوتی لانژ"
              tone="warm"
              chip="فضای کلینیک · تصویر نمادین"
              dense
              className="aspect-[4/5] w-full arch shadow-[var(--site-shadow-card)]"
            />
            <div className="border-ink/8 bg-paper/92 absolute -start-4 bottom-10 hidden w-56 rounded-2xl border p-4 shadow-[0_24px_48px_-32px_rgba(23,59,49,0.55)] backdrop-blur sm:block">
              <p className="serif text-champagne text-[0.6rem] tracking-[0.26em] uppercase">
                Our promise
              </p>
              <p className="text-jade-deep mt-2 text-[0.8rem] leading-6">
                «اگر درمانی برای شما مناسب نباشد، همان را می‌گوییم.»
              </p>
            </div>
            <div className="border-champagne/40 bg-cream text-jade-deep absolute -end-3 -top-4 flex size-16 items-center justify-center rounded-full border text-center text-[0.58rem] leading-4">
              آرامش
              <br />و دقت
            </div>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow={aboutStory.eyebrow}
              title={aboutStory.title}
              lead={aboutStory.lead}
            />
            <ul className="mt-8 flex flex-col gap-4">
              {aboutStory.principles.map((principle, index) => (
                <Reveal
                  key={principle.title}
                  as="li"
                  delay={index * 70}
                  className="border-ink/8 flex items-start gap-3 border-b pb-4 last:border-0"
                >
                  <span className="number-badge text-champagne mt-0.5 text-[1.1rem]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-jade-deep text-[0.88rem] font-semibold">
                      {principle.title}
                    </span>
                    <span className="text-[0.8rem] leading-6 text-muted-foreground">
                      {principle.text}
                    </span>
                  </span>
                </Reveal>
              ))}
            </ul>
            <div className="mt-8">
              <ButtonLink href="/about" variant="outline">
                داستان ما
                <ArrowLeft aria-hidden="true" className="size-4" />
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  Services
       * ---------------------------------------------------------------- */}
      <Section id="services" tone="sage">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="خدمات بیوتی لانژ"
              title="مسیری که با پوست و موی شما هماهنگ می‌شود"
              lead="هر خدمت با یک ارزیابی کوتاه شروع می‌شود تا بدانیم چه چیزی برای شما مناسب است؛ نه فقط چه چیزی قابل انجام است."
            />
            <Reveal variant="end" delay={120} className="hidden shrink-0 md:block">
              <ButtonLink href="/services" variant="outline">
                همهٔ خدمات
                <ArrowLeft aria-hidden="true" className="size-4" />
              </ButtonLink>
            </Reveal>
          </div>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <Reveal as="li" key={service.slug} delay={(index % 3) * 80} className="h-full">
                <ServiceCard service={service} index={index} />
              </Reveal>
            ))}
          </ul>

          <Reveal delay={120}>
            <p className="border-ink/8 bg-paper/50 mt-8 rounded-xl border px-4 py-3 text-[0.72rem] leading-6 text-muted-foreground">
              {serviceDisclaimer}
            </p>
          </Reveal>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  Why us
       * ---------------------------------------------------------------- */}
      <Section tone="jade" className="line-pattern overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="blob bg-sage/10 absolute -start-24 top-10 size-[24rem] blur-3xl" />
          <Botanicals className="text-cream/20 absolute -end-10 -top-10 h-80 w-auto" />
        </div>
        <Container className="relative">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <SectionHeading
                eyebrow={<span className="text-champagne">چرا بیوتی لانژ</span>}
                title="مراقبت، پیش از زیبایی"
                lead="ما به جای وعده‌های بزرگ، روی تجربه‌ای دقیق و آرام تمرکز می‌کنیم؛ از اولین گفت‌وگو تا پیگیری بعد از جلسه."
                titleClassName="text-cream"
              />
              <Reveal delay={180}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <ButtonLink href="/about" variant="light">
                    بیشتر دربارهٔ ما
                    <ArrowLeft aria-hidden="true" className="size-4" />
                  </ButtonLink>
                  <a
                    href={`tel:${siteConfig.contact.phone}`}
                    className="btn btn-ghost text-cream/85 hover:bg-cream/10"
                  >
                    <Phone aria-hidden="true" className="size-4" />
                    گفت‌وگوی تلفنی
                  </a>
                </div>
              </Reveal>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2">
              {whyUs.map((item, index) => {
                const Icon = whyIcons[item.icon];
                return (
                  <Reveal
                    as="li"
                    key={item.title}
                    delay={index * 70}
                    className="border-cream/12 bg-cream/[0.045] hover:border-champagne/35 hover:bg-cream/[0.07] flex flex-col gap-3 rounded-[1.3rem] border p-5 backdrop-blur-sm transition-colors"
                  >
                    <span className="flex items-center justify-between">
                      <span className="border-champagne/30 text-champagne flex size-10 items-center justify-center rounded-full border">
                        <Icon aria-hidden="true" className="size-4.5" />
                      </span>
                      <span className="number-badge text-cream/35 text-[0.95rem]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="text-cream text-[0.95rem] font-semibold">{item.title}</span>
                    <span className="text-cream/65 text-[0.78rem] leading-7">{item.text}</span>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  Process
       * ---------------------------------------------------------------- */}
      <Section tone="paper">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="مسیر مراجعه"
            title="چهار قدم آرام تا انتخاب درست"
            lead="تجربهٔ ما از یک پروتکل ثابت شروع نمی‌شود؛ از شناخت شما شروع می‌شود."
            className="mx-auto"
          />
          <div className="relative mt-14">
            <div
              aria-hidden="true"
              className="gold-rule absolute inset-x-10 top-6 hidden md:block"
            />
            <ol className="grid gap-8 md:grid-cols-4 md:gap-5">
              {processSteps.map((step, index) => (
                <Reveal
                  as="li"
                  key={step.number}
                  delay={index * 90}
                  className="relative flex flex-col items-center gap-3 text-center md:items-start md:text-start"
                >
                  <span className="border-champagne/40 bg-cream relative z-1 flex size-12 items-center justify-center rounded-full border shadow-[0_0_0_6px_var(--site-paper)]">
                    <span className="number-badge text-jade-deep text-[1.05rem]">
                      {step.number}
                    </span>
                  </span>
                  <span className="display text-jade-deep mt-1 text-[1.05rem]">{step.title}</span>
                  <span className="max-w-[30ch] text-[0.8rem] leading-7 text-muted-foreground">
                    {step.text}
                  </span>
                </Reveal>
              ))}
            </ol>
          </div>
          <Reveal delay={150} className="mt-12 flex justify-center">
            <ButtonLink href="/booking">
              <CalendarCheck aria-hidden="true" className="size-4" />
              اولین قدم را بردارید
            </ButtonLink>
          </Reveal>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  Before / after
       * ---------------------------------------------------------------- */}
      <Section tone="cream" className="overflow-hidden">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="نمونهٔ نتایج"
              title="تغییرِ آرام، قابل مشاهده"
              lead="نتیجهٔ واقعی معمولاً تدریجی است. برای مقایسه، چند نمونهٔ نمادین از مسیرهای مراقبتی را ببینید."
            />
            <ul className="mt-7 flex flex-col gap-3">
              {[
                "مقایسهٔ تصویرسازی‌شده، نه عکس واقعی مراجع",
                "تمرکز بر روند تدریجی، نه نتیجهٔ یک‌شبه",
                "انتشار عکس واقعی فقط با رضایت کتبی",
              ].map((text) => (
                <Reveal as="li" key={text} className="flex items-start gap-2.5">
                  <span className="bg-sage-soft text-jade mt-0.5 flex size-5 items-center justify-center rounded-full">
                    <Check aria-hidden="true" className="size-3" />
                  </span>
                  <span className="text-[0.83rem] leading-7 text-muted-foreground">{text}</span>
                </Reveal>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/gallery" variant="outline">
                مشاهدهٔ گالری
                <ArrowLeft aria-hidden="true" className="size-4" />
              </ButtonLink>
              <Link
                href="/blog/realistic-body-contouring"
                className="link-arrow text-jade inline-flex items-center gap-1.5 self-center text-[0.82rem] font-semibold"
              >
                انتظار واقع‌بینانه یعنی چه؟
                <ArrowUpLeft aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>

          <Reveal variant="end">
            <BeforeAfter
              beforeTone="warm"
              afterTone="sage"
              title="شفافیت پوست · نمادین"
              note={galleryNote}
            />
          </Reveal>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  Team
       * ---------------------------------------------------------------- */}
      <Section tone="sage">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="تیم بیوتی لانژ"
              title="آدم‌هایی که کنار شما می‌مانند"
              lead="هر نقش، مسئول بخشی از مسیر شماست: از ارزیابی اولیه تا اجرای جلسه و پیگیری."
            />
            <Reveal variant="end" delay={120} className="shrink-0">
              <ButtonLink href="/team" variant="outline">
                معرفی تیم
                <ArrowLeft aria-hidden="true" className="size-4" />
              </ButtonLink>
            </Reveal>
          </div>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member, index) => (
              <Reveal as="li" key={member.role} delay={index * 80}>
                <article className="card-soft card-lift group overflow-hidden rounded-[1.5rem]">
                  <div className="relative">
                    <MediaFrame
                      src={member.image}
                      alt={`نقش ${member.role} در تیم بیوتی لانژ`}
                      tone={index === 1 ? "rose" : index === 2 ? "cool" : "sage"}
                      dense
                      className="aspect-[4/5] w-full"
                    />
                    <span className="absolute inset-x-0 bottom-0 z-2 flex items-end justify-between p-5">
                      <span className="border-cream/40 bg-cream/15 text-cream flex size-11 items-center justify-center rounded-full border text-[0.95rem] font-semibold backdrop-blur">
                        {member.initials}
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 p-5">
                    <span className="text-champagne text-[0.66rem] tracking-[0.14em] uppercase">
                      {member.name ?? "جایگاه تیم"}
                    </span>
                    <h3 className="display text-jade-deep text-[1.05rem]">{member.role}</h3>
                    <p className="text-[0.78rem] leading-7 text-muted-foreground">{member.bio}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={120}>
            <p className="mt-6 text-[0.7rem] leading-6 text-muted-foreground/85">{teamNote}</p>
          </Reveal>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  Testimonials
       * ---------------------------------------------------------------- */}
      <Section tone="paper" className="overflow-hidden">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="روایت مراجعان"
              title="آرامش، همان چیزی است که بازمی‌گردند"
              lead="این روایت‌ها نمونه‌اند و پس از دریافت اجازهٔ انتشار با نظرات واقعی جایگزین می‌شوند."
            />
            <Reveal variant="end" delay={100} className="hidden md:block">
              <ArchLine className="h-6 w-32" />
            </Reveal>
          </div>
          <TestimonialsStrip className="mt-10" />
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  FAQ
       * ---------------------------------------------------------------- */}
      <Section tone="cream">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="سؤالات پرتکرار"
              title="قبل از رزرو، این‌ها را بدانید"
              lead="اگر پاسخ سؤال‌تان را پیدا نکردید، یک پیام کوتاه کافی است."
            />
            <Reveal delay={160}>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/faq" variant="outline" size="sm">
                  همهٔ سؤالات
                </ButtonLink>
                <ButtonLink href="/contact" variant="ghost" size="sm">
                  پرسیدن سؤال
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </ButtonLink>
              </div>
            </Reveal>
          </div>
          <Reveal variant="end">
            <FaqAccordion items={homeFaq} />
          </Reveal>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- *
       *  Journal
       * ---------------------------------------------------------------- */}
      <Section tone="paper">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="مجلهٔ بیوتی لانژ"
              title="خواندنی‌های آرام برای مراقبت بهتر"
              lead="اطلاعات عمومی و کاربردی دربارهٔ پوست، مو و انتخاب مسیر مراقبت."
            />
            <Reveal variant="end" delay={100} className="shrink-0">
              <ButtonLink href="/blog" variant="outline">
                همهٔ مطالب
                <ArrowLeft aria-hidden="true" className="size-4" />
              </ButtonLink>
            </Reveal>
          </div>

          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {articles.slice(0, 3).map((article, index) => (
              <Reveal as="li" key={article.slug} delay={index * 80}>
                <Link
                  href={`/blog/${article.slug}`}
                  className="card-soft card-lift group flex h-full flex-col overflow-hidden rounded-[1.4rem]"
                >
                  <span className="relative block aspect-[16/10]">
                    <PlaceholderArt tone={articleTones[article.category] ?? "sage"} />
                    <span className="absolute start-3 top-3 z-2">
                      <span className="chip bg-paper/85">{article.categoryLabel}</span>
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col gap-2.5 p-5">
                    <span className="flex items-center gap-2 text-[0.66rem] text-muted-foreground">
                      {formatArticleDate(article.publishedAt)}
                      <span aria-hidden="true">·</span>
                      {article.readingMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
                    </span>
                    <span className="display text-jade-deep group-hover:text-jade text-[1.05rem] leading-7 transition-colors">
                      {article.title}
                    </span>
                    <span className="text-[0.78rem] leading-7 text-muted-foreground">
                      {article.excerpt}
                    </span>
                    <span className="text-jade mt-auto flex items-center gap-1.5 pt-2 text-[0.76rem] font-semibold">
                      ادامهٔ مطلب
                      <ArrowUpLeft
                        aria-hidden="true"
                        className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                      />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Container>
      </Section>

      <JsonLd data={faqJsonLd(homeFaq)} />
    </>
  );
}
