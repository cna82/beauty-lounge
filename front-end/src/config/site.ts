/**
 * Central configuration for the public showcase site.
 *
 * Everything the owner must replace is marked `TODO(owner)`. The admin panel
 * also imports `name`, `description`, `url` and `serviceLines` from this file,
 * so keep those keys stable.
 */
export const siteConfig = {
  name: "بیوتی لانژ",
  englishName: "Beauty Lounge",
  shortName: "بیوتی لانژ",
  description: "کلینیک پوست، مو، زیبایی و لاغری بیوتی لانژ؛ مراقبت تخصصی، آرام و شخصی‌سازی‌شده.",
  url: "https://beautylounge.ir",
  locale: "fa_IR",
  /** TODO(owner): final headline and supporting line. */
  tagline: "زیبایی، در آرامش",
  heroTitle: "آرام بگیر، بدرخش.",
  heroLead:
    "در بیوتی لانژ، مراقبت از پوست، مو و زیبایی را با دقت، حوصله و نگاهی شخصی‌سازی‌شده همراه می‌کنیم؛ بدون شتاب و بدون قالب‌های آماده.",
  /** The three confirmed service lines (used by the admin panel too). */
  serviceLines: [
    { key: "laser", title: "لاین لیزر" },
    { key: "doctor", title: "لاین دکتر" },
    { key: "slimming", title: "لاین لاغری" },
  ],

  contact: {
    /** TODO(owner): replace every placeholder below. */
    phoneDisplay: "۰۲۱ ۰۰۰۰ ۰۰۰۰",
    phone: "+982100000000",
    mobileDisplay: "۰۹۱۲ ۰۰۰ ۰۰۰۰",
    mobile: "+989120000000",
    whatsapp: "https://wa.me/989120000000",
    email: "hello@beautylounge.example",
    address: "تهران، خیابان ولیعصر، پلاک ۰۰۰، طبقهٔ دوم",
    addressShort: "ولیعصر، تهران",
    postalCode: "۰۰۰۰۰۰۰۰۰۰",
    /** Opens the location in the visitor's map app. Replace the query. */
    mapLink: "https://www.google.com/maps/search/?api=1&query=Tehran+Valiasr",
    mapEmbed: "https://www.google.com/maps?q=Tehran%20Valiasr&z=15&output=embed&hl=fa",
    parkingNote: "پارکینگ اختصاصی در ساختمان؛ ورود از درِ شرقی.",
  },

  /** TODO(owner): confirm opening hours, holidays and Friday policy. */
  hours: [
    { days: "شنبه تا چهارشنبه", time: "۱۰:۰۰ تا ۲۰:۰۰" },
    { days: "پنجشنبه", time: "۱۰:۰۰ تا ۱۷:۰۰" },
    { days: "جمعه", time: "فقط با هماهنگی قبلی" },
  ],
  closedNote: "پذیرش آخرین نوبت، یک ساعت پیش از پایان وقت کاری است.",

  /** TODO(owner): replace with the real social profile URLs. */
  socials: [
    {
      key: "instagram",
      label: "اینستاگرام",
      handle: "@beautylounge",
      href: "https://instagram.com/",
    },
    { key: "whatsapp", label: "واتساپ", handle: "پیام مستقیم", href: "https://wa.me/989120000000" },
    { key: "telegram", label: "تلگرام", handle: "@beautylounge", href: "https://t.me/" },
    { key: "eitaa", label: "ایتا", handle: "بیوتی لانژ", href: "https://eitaa.com/" },
  ] as const,

  /** Editorial image slots. Set a path (e.g. `/site/hero.jpg`) to use next/image. */
  images: {
    hero: null as string | null,
    about: null as string | null,
    clinic: null as string | null,
    team: null as string | null,
  },

  /** TODO(owner): optional trust badges. Leave empty to hide the row. */
  trustBadges: [] as { label: string; src?: string; href?: string }[],

  legal: {
    /** TODO(owner): legal entity / licence details, reviewed by a lawyer. */
    entity: "مؤسسهٔ زیبایی بیوتی لانژ",
    registration: "شمارهٔ ثبت: در انتظار درج",
  },
} as const;

export type SocialKey = (typeof siteConfig.socials)[number]["key"];
export type ServiceLineKey = (typeof siteConfig.serviceLines)[number]["key"];

export type SiteNavItem = {
  href: string;
  label: string;
  /** Short description used by the mobile drawer. */
  hint?: string;
};

export const siteNav: SiteNavItem[] = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/gallery", label: "نمونه‌ها" },
  { href: "/about", label: "درباره ما" },
  { href: "/team", label: "تیم" },
  { href: "/blog", label: "مجله" },
  { href: "/faq", label: "سؤالات" },
  { href: "/contact", label: "تماس" },
];

export const legalNav: SiteNavItem[] = [
  { href: "/privacy", label: "حریم خصوصی" },
  { href: "/terms", label: "قوانین و مقررات" },
];

/** Shared teme/colour values (also mirrored in `(site)/site.css`). */
export const siteTheme = {
  themeColor: "#f6f2ea",
  backgroundColor: "#f6f2ea",
  accent: "#2f6b5a",
  gold: "#c3a06a",
} as const;
