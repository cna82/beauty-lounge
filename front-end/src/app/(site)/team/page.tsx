import { ArrowLeft, CalendarCheck, Heart, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { team, teamNote } from "@/config/content";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Container, Section } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { MediaFrame } from "@/components/site/media-frame";
import { Botanicals, Sparkle } from "@/components/site/decor";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "تیم",
  description:
    "تیم بیوتی لانژ: نقش‌های مراقبت پوست و مو، لیزر و فیسیال و مشاورهٔ زیبایی. هر نقش مسئول بخشی از مسیر مراقبت شماست.",
  path: "/team",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "تیم", href: "/team" },
];

const tones = ["sage", "rose", "cool"] as const;

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="تیم"
        title={
          <>
            آدم‌هایی که
            <span className="text-jade"> کنار شما </span>
            می‌مانند
          </>
        }
        lead="در بیوتی لانژ، هر نقش مسئول بخشی از مسیر شماست: از ارزیابی اولیه و انتخاب درمان تا اجرای جلسه و پیگیری پس از آن."
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href="/booking">
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو مشاوره
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              تماس با تیم
              <ArrowLeft aria-hidden="true" className="size-4" />
            </ButtonLink>
          </>
        }
        aside={
          <div className="card-soft rounded-[1.4rem] p-5">
            <p className="serif text-champagne text-[0.6rem] tracking-[0.28em] uppercase">
              One team
            </p>
            <p className="display text-jade-deep mt-3 text-[1.05rem] leading-7">
              یک تیم، یک مسیر؛ با پیگیری مشترک و توضیح شفاف هر مرحله.
            </p>
            <div className="mt-4 flex items-center gap-2 text-[0.72rem] text-muted-foreground">
              <Heart aria-hidden="true" className="text-jade size-3.5" />
              مراقبت، بخشی از خدمت است.
            </div>
          </div>
        }
      />

      <Section tone="cream">
        <Container>
          <div className="grid gap-6 md:grid-cols-3">
            {team.map((member, index) => (
              <Reveal key={member.role} delay={index * 80}>
                <article className="card-soft card-lift flex h-full flex-col overflow-hidden rounded-[1.5rem]">
                  <div className="relative">
                    <MediaFrame
                      src={member.image}
                      alt={`نقش ${member.role} در بیوتی لانژ`}
                      tone={tones[index] ?? "sage"}
                      dense
                      className="aspect-[4/5] w-full"
                    />
                    <span className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between p-5">
                      <span className="border-cream/40 bg-cream/15 text-cream flex size-12 items-center justify-center rounded-full border text-[1rem] font-semibold backdrop-blur">
                        {member.initials}
                      </span>
                      <Sparkle className="size-4" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2.5 p-6">
                    <span className="text-champagne text-[0.64rem] tracking-[0.16em] uppercase">
                      {member.name ?? "جایگاه تیم"}
                    </span>
                    <h2 className="display text-jade-deep text-[1.12rem]">{member.role}</h2>
                    <p className="text-[0.8rem] leading-7 text-muted-foreground">{member.bio}</p>
                    <p className="border-ink/8 text-jade/85 mt-auto border-t pt-3 text-[0.72rem] leading-6">
                      {member.focus}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="border-ink/8 bg-paper/60 mt-7 rounded-xl border px-4 py-3 text-[0.72rem] leading-6 text-muted-foreground">
            {teamNote}
          </p>
        </Container>
      </Section>

      <Section tone="jade" tight className="line-pattern overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Botanicals className="text-cream/20 absolute -end-8 top-0 h-64 w-auto" />
        </div>
        <Container className="relative grid items-center gap-8 md:grid-cols-[1.3fr_0.7fr]">
          <div>
            <h2 className="display text-cream text-[clamp(1.5rem,3vw,2.2rem)] leading-[1.45]">
              به تیمی فکر می‌کنید که آرامش را جدی می‌گیرد؟
            </h2>
            <p className="text-cream/70 mt-3 max-w-xl text-[0.85rem] leading-7">
              اگر در حوزهٔ مراقبت پوست، مو یا زیبایی تجربه دارید و به صداقت و پیگیری باور دارید،
              خوشحال می‌شویم گفت‌وگو کنیم.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <ButtonLink href="/contact" variant="gold">
              <MessageCircle aria-hidden="true" className="size-4" />
              همکاری با ما
            </ButtonLink>
            <a href={`tel:${siteConfig.contact.phone}`} className="btn btn-ghost text-cream/85">
              تماس
            </a>
          </div>
        </Container>
      </Section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
