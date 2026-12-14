import { CalendarCheck, Check } from "lucide-react";
import { galleryNote } from "@/config/content";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Container, Section, SectionHeading } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "گالری نمونه‌ها",
  description:
    "گالری نمادین بیوتی لانژ؛ نمونه‌های تصویرسازی‌شده از مسیرهای مراقبت پوست، لیزر، فیسیال و لاغری. عکس‌های واقعی فقط با رضایت کتبی منتشر می‌شوند.",
  path: "/gallery",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "گالری", href: "/gallery" },
];

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="گالری"
        title={
          <>
            تغییرِ آرام،
            <span className="text-jade"> قابل مشاهده</span>
          </>
        }
        lead="این گالری، بازنمایی نمادین مسیرهای مراقبتی است؛ نه وعدهٔ نتیجه. برای انتشار هر تصویر واقعی، رضایت کتبی مراجع را می‌گیریم."
        crumbs={crumbs}
        actions={
          <ButtonLink href="/booking">
            <CalendarCheck aria-hidden="true" className="size-4" />
            رزرو مشاوره
          </ButtonLink>
        }
        aside={
          <div className="card-soft rounded-[1.4rem] p-5">
            <p className="serif text-champagne text-[0.6rem] tracking-[0.28em] uppercase">
              Honest gallery
            </p>
            <p className="display text-jade-deep mt-3 text-[1.02rem] leading-7">
              نتیجهٔ واقعی، تدریجی و برای هر فرد متفاوت است.
            </p>
            <ul className="mt-4 flex flex-col gap-2 text-[0.74rem] text-muted-foreground">
              {["بدون ویرایش گمراه‌کننده", "فقط با رضایت کتبی", "همراه با توضیح مسیر"].map(
                (item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check aria-hidden="true" className="text-jade mt-0.5 size-3.5 shrink-0" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>
        }
      />

      <Section tone="cream">
        <Container>
          <SectionHeading
            eyebrow="نمونه‌های تصویرسازی‌شده"
            title="مسیرهای مراقبت، در یک نگاه"
            lead="برای دیدن جزئیات، هر نمونه را باز کنید. دسته‌بندی‌ها کمک می‌کنند نزدیک‌ترین مسیر را پیدا کنید."
            className="mb-9"
          />
          <Reveal>
            <GalleryGrid />
          </Reveal>
          <p className="border-ink/8 bg-paper/60 mt-8 rounded-xl border px-4 py-3 text-[0.72rem] leading-6 text-muted-foreground">
            {galleryNote} تصویرسازی‌ها ابزار ارتباطی‌اند و جای عکس واقعی مراجع را نمی‌گیرند.
          </p>
        </Container>
      </Section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
