import { siteConfig } from "@/config/site";
import { absoluteUrl, OG_IMAGE } from "./site-seo";
import type { FaqItem } from "@/config/content";

export type JsonLdValue =
  string | number | boolean | null | JsonLdValue[] | { [key: string]: JsonLdValue };

export function beautySalonJsonLd(): { [key: string]: JsonLdValue } {
  return {
    "@context": "https://schema.org",
    "@type": ["BeautySalon", "MedicalBusiness", "LocalBusiness"],
    "@id": absoluteUrl("/#clinic"),
    name: siteConfig.name,
    alternateName: siteConfig.englishName,
    description: siteConfig.description,
    url: siteConfig.url,
    image: [absoluteUrl(OG_IMAGE)],
    telephone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.contact.address,
      addressLocality: "تهران",
      addressRegion: "تهران",
      addressCountry: "IR",
      postalCode: siteConfig.contact.postalCode,
    },
    areaServed: {
      "@type": "City",
      name: "تهران",
    },
    sameAs: siteConfig.socials.map((social) => social.href),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
        opens: "10:00",
        closes: "20:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Thursday",
        opens: "10:00",
        closes: "17:00",
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]): {
  [key: string]: JsonLdValue;
} {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export function faqJsonLd(items: FaqItem[]): { [key: string]: JsonLdValue } {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function articleJsonLd(article: {
  title: string;
  excerpt: string;
  slug: string;
  publishedAt: string;
  author: string;
}): { [key: string]: JsonLdValue } {
  const url = absoluteUrl(`/blog/${article.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    inLanguage: "fa-IR",
    mainEntityOfPage: url,
    url,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    image: [absoluteUrl(OG_IMAGE)],
    author: {
      "@type": "Organization",
      name: article.author,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };
}

export function serviceJsonLd(service: { title: string; slug: string; summary: string }): {
  [key: string]: JsonLdValue;
} {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    serviceType: service.title,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: {
      "@type": "BeautySalon",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    areaServed: {
      "@type": "City",
      name: "تهران",
    },
  };
}
