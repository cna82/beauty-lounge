import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
import { Container, Section } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { ContactForm } from "@/features/site-forms/components/contact-form";
import { JsonLd } from "@/components/site/json-ld";
import { Botanicals } from "@/components/site/decor";

export const metadata = pageMetadata({
  title: "تماس با ما",
  description:
    "راه‌های تماس با بیوتی لانژ: تلفن، واتساپ، ایمیل، آدرس و ساعات کاری. برای سؤال دربارهٔ خدمات یا هماهنگی نوبت، پیام خود را بفرستید.",
  path: "/contact",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "تماس با ما", href: "/contact" },
];

const contactChannels = [
  {
    icon: Phone,
    label: "تلفن کلینیک",
    value: siteConfig.contact.phoneDisplay,
    href: `tel:${siteConfig.contact.phone}`,
    dir: "ltr" as const,
  },
  {
    icon: MessageCircle,
    label: "واتساپ",
    value: "پیام مستقیم",
    href: siteConfig.contact.whatsapp,
    dir: undefined,
  },
  {
    icon: Mail,
    label: "ایمیل",
    value: siteConfig.contact.email,
    href: `mailto:${siteConfig.contact.email}`,
    dir: "ltr" as const,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="تماس"
        title={
          <>
            حرف بزنیم؛
            <span className="text-jade"> بدون عجله</span>
          </>
        }
        lead="برای سؤال دربارهٔ خدمات، هماهنگی نوبت یا هر گفت‌وگوی دیگر، از راهی که برایتان راحت‌تر است با ما در تماس باشید."
        crumbs={crumbs}
      />

      <Section tone="cream">
        <Container className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <Reveal>
            <ContactForm />
          </Reveal>

          <div className="flex flex-col gap-5">
            <Reveal variant="end" className="card-soft rounded-[1.4rem] p-6">
              <h2 className="display text-jade-deep text-[1.15rem]">راه‌های مستقیم</h2>
              <ul className="mt-4 flex flex-col gap-3">
                {contactChannels.map((channel) => (
                  <li key={channel.label}>
                    <a
                      href={channel.href}
                      target={channel.href.startsWith("http") ? "_blank" : undefined}
                      rel={channel.href.startsWith("http") ? "noreferrer noopener" : undefined}
                      className="group border-ink/8 bg-cream/50 hover:border-jade/35 hover:bg-cream flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors"
                    >
                      <span className="bg-sage-soft text-jade-deep group-hover:bg-jade group-hover:text-cream flex size-9 items-center justify-center rounded-full transition-colors">
                        <channel.icon aria-hidden="true" className="size-4" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[0.68rem] text-muted-foreground">
                          {channel.label}
                        </span>
                        <span
                          dir={channel.dir}
                          className="text-jade-deep truncate text-[0.82rem] font-medium"
                        >
                          {channel.value}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="border-ink/8 mt-5 border-t pt-4">
                <p className="flex items-start gap-2 text-[0.8rem] leading-7 text-muted-foreground">
                  <MapPin aria-hidden="true" className="text-jade mt-1 size-4 shrink-0" />
                  <a
                    href={siteConfig.contact.mapLink}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:text-jade-deep transition-colors"
                  >
                    {siteConfig.contact.address}
                  </a>
                </p>
                <p className="mt-2 text-[0.72rem] text-muted-foreground/85">
                  {siteConfig.contact.parkingNote}
                </p>
              </div>

              <div className="border-ink/8 mt-4 border-t pt-4">
                <h3 className="text-jade-deep flex items-center gap-1.5 text-[0.8rem] font-semibold">
                  <Clock aria-hidden="true" className="text-jade size-4" />
                  ساعات کاری
                </h3>
                <ul className="mt-2 flex flex-col gap-1 text-[0.76rem] text-muted-foreground">
                  {siteConfig.hours.map((hour) => (
                    <li key={hour.days} className="flex items-center justify-between gap-4">
                      <span>{hour.days}</span>
                      <span className="text-jade-deep tabular">{hour.time}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[0.68rem] leading-5 text-muted-foreground/80">
                  {siteConfig.closedNote}
                </p>
              </div>
            </Reveal>

            <Reveal
              variant="end"
              delay={100}
              className="card-soft overflow-hidden rounded-[1.4rem]"
            >
              <div className="bg-sage-soft relative h-56 overflow-hidden sm:h-64">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 240"
                  className="h-full w-full"
                  preserveAspectRatio="xMidYMid slice"
                  fill="none"
                >
                  <rect width="400" height="240" fill="#e8efe6" />
                  <g stroke="#d5e0d3" strokeWidth="1">
                    {[40, 80, 120, 160, 200].map((y) => (
                      <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} />
                    ))}
                    {[40, 90, 140, 190, 240, 290, 340].map((x) => (
                      <line key={`v${x}`} x1={x} y1="0" x2={x} y2="240" />
                    ))}
                  </g>
                  <g fill="#dfe9dd">
                    <rect x="44" y="44" width="42" height="32" rx="4" />
                    <rect x="94" y="44" width="72" height="32" rx="4" />
                    <rect x="194" y="84" width="42" height="32" rx="4" />
                    <rect x="244" y="124" width="92" height="32" rx="4" />
                    <rect x="44" y="164" width="92" height="32" rx="4" />
                    <rect x="144" y="164" width="42" height="32" rx="4" />
                  </g>
                  <g fill="#d8e6d5" opacity="0.75">
                    <circle cx="330" cy="40" r="26" />
                    <circle cx="70" cy="210" r="34" />
                  </g>
                  <path
                    d="M-10 96c74 0 96 34 170 34 80 0 98-42 170-42 30 0 56 8 76 18"
                    stroke="#f6f2ea"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <path
                    d="M-10 96c74 0 96 34 170 34 80 0 98-42 170-42 30 0 56 8 76 18"
                    stroke="#cbbd9f"
                    strokeWidth="1.4"
                    strokeDasharray="5 7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M118 -10c0 60 18 92 18 144 0 34-10 68-22 106"
                    stroke="#f6f2ea"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <g transform="translate(218 108)">
                    <circle r="26" fill="#2f6b5a" opacity="0.12" />
                    <circle r="16" fill="#2f6b5a" opacity="0.18" />
                    <path
                      d="M0-13c-7.2 0-13 5.6-13 12.6C-13 9-3 18 0 21c3-3 13-12 13-21.4C13-7.4 7.2-13 0-13Z"
                      fill="#2f6b5a"
                    />
                    <circle cy="-1.5" r="4.6" fill="#f6f2ea" />
                  </g>
                </svg>
                <span className="bg-paper/90 text-jade-deep absolute start-3 bottom-3 rounded-full px-3 py-1 text-[0.62rem] font-medium shadow-sm backdrop-blur-sm">
                  نقشهٔ شماتیک · موقعیت نمونه
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <p className="text-[0.72rem] leading-5 text-muted-foreground">
                  نقشهٔ نمونه؛ موقعیت دقیق پس از تکمیل اطلاعات جایگزین می‌شود.
                </p>
                <a
                  href={siteConfig.contact.mapLink}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-jade hover:text-jade-deep shrink-0 text-[0.72rem] font-semibold transition-colors"
                >
                  مسیریابی
                </a>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      <section aria-hidden="true" className="bg-sage relative overflow-hidden pb-4">
        <Botanicals className="text-jade/25 mx-auto h-24 w-auto" />
      </section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
