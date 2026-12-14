import { CalendarCheck, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/site-seo";
import { breadcrumbJsonLd } from "@/lib/site-jsonld";
import { ButtonLink, Section } from "@/components/site/primitives";
import { PageHero } from "@/components/site/page-hero";
import { LegalSections, type LegalSection } from "@/components/site/legal-sections";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "حریم خصوصی",
  description:
    "سیاست حریم خصوصی بیوتی لانژ؛ چه اطلاعاتی جمع‌آوری می‌شود، چگونه استفاده و نگهداری می‌شود و چه حقوقی برای اصلاح یا حذف آن دارید.",
  path: "/privacy",
});

const crumbs = [
  { name: "خانه", href: "/" },
  { name: "حریم خصوصی", href: "/privacy" },
];

const sections: LegalSection[] = [
  {
    id: "intro",
    title: "کوتاه و شفاف",
    paragraphs: [
      "این سیاست توضیح می‌دهد وب‌سایت بیوتی لانژ چه اطلاعاتی را دریافت می‌کند، چرا آن‌ها را نگه می‌داریم و شما چه انتخاب‌هایی دارید. ما اطلاعات را فقط برای هماهنگی درخواست‌ها و بهبود تجربهٔ مراجعه استفاده می‌کنیم و آن را نمی‌فروشیم.",
      "این متن یک نسخهٔ اولیه است و پیش از انتشار نهایی باید با جزئیات حقوقی و مجوزهای رسمی کلینیک تطبیق داده شود.",
    ],
  },
  {
    id: "data",
    title: "چه اطلاعاتی جمع‌آوری می‌شود",
    list: [
      "اطلاعاتی که خودتان در فرم تماس یا رزرو وارد می‌کنید: نام، شمارهٔ تماس، موضوع پیام، متن پیام و توضیحات اختیاری.",
      "اطلاعات درخواست رزرو: خدمت انتخابی، تاریخ و ساعت پیشنهادی.",
      "اطلاعات فنی محدود برای امنیت و جلوگیری از سوءاستفاده، مانند نشانی IP در سمت سرور و زمان ارسال درخواست.",
      "در صورت تماس تلفنی یا پیام در شبکه‌های اجتماعی، اطلاعاتی که خودتان به اشتراک می‌گذارید.",
    ],
  },
  {
    id: "purpose",
    title: "چرا این اطلاعات را داریم",
    list: [
      "پاسخ به سؤال‌ها و درخواست‌های شما و هماهنگی نوبت.",
      "تأیید زمان و اطلاع‌رسانی دربارهٔ تغییرات نوبت.",
      "بهبود کیفیت خدمات و تجربهٔ مراجعه، به‌صورت کلی و بدون افشای هویت.",
      "حفاظت از وب‌سایت در برابر درخواست‌های مخرب یا اسپم.",
    ],
  },
  {
    id: "retention",
    title: "نگهداری و حذف",
    paragraphs: [
      "درخواست‌های تماس و رزرو برای مدتی محدود نگهداری می‌شوند تا بتوانیم پیگیری کنیم. مدت دقیق نگهداری باید با سیاست رسمی کلینیک نهایی شود.",
      "اگر می‌خواهید اطلاعات ارسال‌شدهٔ خود را حذف کنید، با ما تماس بگیرید. در حد امکان و با رعایت الزامات قانونی، اطلاعات حذف یا بی‌نام می‌شود.",
    ],
  },
  {
    id: "sharing",
    title: "اشتراک‌گذاری",
    paragraphs: [
      "ما اطلاعات شخصی شما را نمی‌فروشیم. اطلاعات ممکن است فقط با ارائه‌دهندگان خدمات فنی ضروری (مانند میزبانی وب) و در حد نیاز پردازش شود، یا در صورتی که قانون الزام کند.",
    ],
  },
  {
    id: "cookies",
    title: "کوکی‌ها و ابزارهای تحلیلی",
    paragraphs: [
      "این وب‌سایت برای کارکردهای اصلی خود ممکن است از کوکی‌های ضروری استفاده کند. اگر در آینده ابزار تحلیلی یا تبلیغاتی فعال شود، این سیاست و تنظیمات رضایت به‌روزرسانی خواهد شد.",
      "می‌توانید کوکی‌ها را در تنظیمات مرورگر خود محدود کنید؛ برخی بخش‌ها ممکن است در این حالت درست کار نکنند.",
    ],
  },
  {
    id: "rights",
    title: "حقوق شما",
    list: [
      "دسترسی به اطلاعاتی که دربارهٔ شما نگه می‌داریم.",
      "درخواست اصلاح اطلاعات نادرست.",
      "درخواست حذف اطلاعات، با رعایت الزامات قانونی و سوابق لازم.",
      "پس گرفتن رضایت برای ارتباط‌های غیرضروری.",
    ],
  },
  {
    id: "security",
    title: "امنیت",
    paragraphs: [
      "ما از اقدامات فنی و سازمانی متعارف برای محافظت از اطلاعات استفاده می‌کنیم. با این حال، هیچ روش انتقال یا ذخیره‌سازی کاملاً بدون ریسک نیست. لطفاً از ارسال اطلاعات حساس پزشکی از طریق فرم عمومی خودداری کنید؛ این موارد در مشاورهٔ حضوری بررسی می‌شوند.",
    ],
  },
  {
    id: "contact",
    title: "تماس دربارهٔ حریم خصوصی",
    paragraphs: [
      `برای هر پرسش یا درخواست مربوط به حریم خصوصی، با ${siteConfig.name} تماس بگیرید یا به ${siteConfig.contact.email} ایمیل بزنید.`,
      `${siteConfig.legal.entity} · ${siteConfig.legal.registration}`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="حریم خصوصی"
        title="اطلاعات شما، امانت شما"
        lead="می‌خواهیم بدانید چه اطلاعاتی دریافت می‌کنیم، چرا و چگونه از آن مراقبت می‌کنیم. این صفحه نسخهٔ اولیه است و پیش از انتشار نهایی بازبینی حقوقی می‌شود."
        crumbs={crumbs}
      />

      <Section tone="paper" tight>
        <LegalSections sections={sections} />
        <div className="site-container-narrow pb-14">
          <div className="card-soft flex flex-col items-start justify-between gap-4 rounded-[1.3rem] p-6 sm:flex-row sm:items-center">
            <p className="max-w-md text-[0.8rem] leading-7 text-muted-foreground">
              سؤالی دربارهٔ داده‌های خود دارید؟ خوشحال می‌شویم شفاف توضیح دهیم.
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
