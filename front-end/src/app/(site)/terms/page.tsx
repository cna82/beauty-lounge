import { CalendarCheck, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Section } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { LegalSections, type LegalSection } from "@/components/site/legal-sections";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "قوانین و مقررات",
  description:
    "قوانین استفاده از وب‌سایت و خدمات بیوتی لانژ؛ رزرو و لغو نوبت، تعرفه‌ها، محدودیت‌های درمان، مسئولیت‌ها و مالکیت محتوا.",
  path: "/terms",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "قوانین و مقررات", href: "/terms" },
];

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "پذیرش قوانین",
    paragraphs: [
      "با استفاده از این وب‌سایت یا ارسال درخواست، با این قوانین موافقت می‌کنید. اگر با بخشی از آن موافق نیستید، لطفاً از فرم‌ها استفاده نکنید و برای هماهنگی تلفنی تماس بگیرید.",
      "این متن نسخهٔ اولیه است و پیش از انتشار نهایی باید با قوانین رسمی کلینیک تطبیق داده شود.",
    ],
  },
  {
    id: "content",
    title: "ماهیت محتوا و خدمات",
    paragraphs: [
      "محتوای وب‌سایت، از جمله صفحات خدمات و مطالب مجله، اطلاعات عمومی است و جای مشاورهٔ پزشکی، تشخیص یا توصیهٔ درمانی را نمی‌گیرد. مناسب‌بودن هر خدمت فقط پس از ارزیابی حضوری و بررسی سابقهٔ پزشکی مشخص می‌شود.",
      "تصویرها و نمونه‌های گالری ممکن است تصویرسازی نمادین باشند؛ وضعیت واقعی هر مورد در توضیح همان بخش مشخص می‌شود.",
    ],
  },
  {
    id: "booking",
    title: "رزرو، تأیید و لغو نوبت",
    list: [
      "درخواست آنلاین، نوبت قطعی محسوب نمی‌شود؛ نوبت پس از تأیید تلفنی یا پیامی نهایی می‌شود.",
      "لطفاً تا ۲۴ ساعت پیش از نوبت، در صورت لغو یا جابه‌جایی اطلاع دهید تا زمان به مراجع دیگر اختصاص یابد.",
      "تأخیر بیش از حد ممکن است به کوتاه‌شدن یا جابه‌جایی جلسه منجر شود.",
      "کلینیک در صورت بروز شرایط پیش‌بینی‌نشده می‌تواند نوبت را جابه‌جا کند و موضوع را در اولین فرصت اطلاع می‌دهد.",
    ],
  },
  {
    id: "pricing",
    title: "تعرفه‌ها و پرداخت",
    paragraphs: [
      "تعرفهٔ پایه در صفحهٔ خدمات و هنگام رزرو اعلام می‌شود. اگر برنامهٔ درمان ترکیبی یا تعداد جلسات متفاوت باشد، هزینه پس از مشاوره به‌صورت شفاف مشخص می‌شود.",
      "تعرفه‌ها ممکن است در طول زمان تغییر کنند؛ مبلغ نهایی پیش از انجام خدمت به شما اعلام می‌شود.",
    ],
  },
  {
    id: "eligibility",
    title: "شرایط انجام درمان",
    paragraphs: [
      "برخی شرایط مانند بارداری، شیردهی، بیماری‌های خاص، مصرف داروهای حساس‌کننده، عفونت فعال یا سابقهٔ واکنش شدید می‌تواند مانع انجام برخی خدمات باشد. شما موافقت می‌کنید اطلاعات پزشکی مرتبط را صادقانه در اختیار تیم درمان قرار دهید.",
      "در صورت وجود هرگونه تردید، انجام خدمت ممکن است به تعویق بیفتد یا روش دیگری پیشنهاد شود.",
    ],
  },
  {
    id: "results",
    title: "نتایج و انتظارات",
    paragraphs: [
      "نتیجهٔ خدمات زیبایی برای هر فرد متفاوت است و نمی‌توان نتیجهٔ قطعی یا یکسان وعده داد. ما انتظارات واقع‌بینانه را توضیح می‌دهیم، اما پاسخ بدن و پوست می‌تواند متفاوت باشد.",
      "هیچ ادعای درمان قطعی بیماری در این وب‌سایت مطرح نمی‌شود.",
    ],
  },
  {
    id: "liability",
    title: "مسئولیت",
    paragraphs: [
      "کلینیک تلاش می‌کند اطلاعات این وب‌سایت دقیق و به‌روز باشد، اما ممکن است خطا یا تأخیر در به‌روزرسانی رخ دهد. استفاده از اطلاعات سایت به تصمیم خود شماست.",
      "برای هماهنگی نهایی، همیشه با کلینیک تماس بگیرید یا در مشاورهٔ حضوری سؤال کنید.",
    ],
  },
  {
    id: "ip",
    title: "مالکیت محتوا",
    paragraphs: [
      "متن‌ها، طراحی‌ها، تصویرسازی‌ها و نشان‌های این وب‌سایت متعلق به بیوتی لانژ یا دارندگان مجوز آن است. استفادهٔ تجاری یا بازنشر بدون اجازه مجاز نیست. نقل‌قول کوتاه با ذکر منبع، در صورت غیرتجاری‌بودن، معمولاً پذیرفته است.",
    ],
  },
  {
    id: "privacy",
    title: "حریم خصوصی",
    paragraphs: [
      "پردازش اطلاعات شخصی شما تابع سیاست حریم خصوصی است. لطفاً آن صفحه را نیز مطالعه کنید.",
    ],
  },
  {
    id: "changes",
    title: "تغییر قوانین",
    paragraphs: [
      "این قوانین ممکن است به‌روزرسانی شود. نسخهٔ معتبر، همان نسخه‌ای است که در این صفحه منتشر شده است. تغییرات مهم در همین صفحه اطلاع‌رسانی می‌شود.",
    ],
  },
  {
    id: "contact",
    title: "تماس",
    paragraphs: [
      `برای هر پرسش دربارهٔ این قوانین، با ${siteConfig.name} تماس بگیرید یا به ${siteConfig.contact.email} ایمیل بزنید.`,
      `${siteConfig.legal.entity} · ${siteConfig.legal.registration}`,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="قوانین و مقررات"
        title="برای تجربه‌ای شفاف و آرام"
        lead="این صفحه، چارچوب استفاده از وب‌سایت و هماهنگی خدمات را توضیح می‌دهد. نسخهٔ نهایی پیش از انتشار با مشاور حقوقی بازبینی می‌شود."
        crumbs={crumbs}
      />

      <Section tone="paper" tight>
        <LegalSections sections={sections} />
        <div className="site-container-narrow pb-14">
          <div className="card-soft flex flex-col items-start justify-between gap-4 rounded-[1.3rem] p-6 sm:flex-row sm:items-center">
            <p className="max-w-md text-[0.8rem] leading-7 text-muted-foreground">
              دربارهٔ شرایط رزرو یا هزینه‌ها سؤالی دارید؟ شفاف پاسخ می‌دهیم.
            </p>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <ButtonLink href="/contact" size="sm">
                <MessageCircle aria-hidden="true" className="size-4" />
                تماس
              </ButtonLink>
              <ButtonLink href="/booking" variant="outline" size="sm">
                <CalendarCheck aria-hidden="true" className="size-4" />
                رزرو
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
