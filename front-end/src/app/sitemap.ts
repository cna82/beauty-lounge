import type { MetadataRoute } from "next";
import { articles } from "@/config/blog";
import { services } from "@/config/services";
import { siteConfig, legalNav } from "@/config/site";

/**
 * Static sitemap. Intentionally omits `lastModified`: generating "now" would
 * turn this route into a request-time render under Cache Components, while a
 * hand-maintained date adds little for a content-managed showcase.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const url = (path: string) => `${base}${path === "/" ? "" : path}`;

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/services", changeFrequency: "monthly", priority: 0.9 },
    { path: "/booking", changeFrequency: "monthly", priority: 0.9 },
    { path: "/about", changeFrequency: "yearly", priority: 0.7 },
    { path: "/team", changeFrequency: "yearly", priority: 0.6 },
    { path: "/gallery", changeFrequency: "monthly", priority: 0.7 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.8 },
  ];

  const serviceRoutes = services.map((service) => ({
    url: url(`/services/${service.slug}`),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const articleRoutes = articles.map((article) => ({
    url: url(`/blog/${article.slug}`),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  const legalRoutes = legalNav.map((item) => ({
    url: url(item.href),
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: url(route.path),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...serviceRoutes,
    ...articleRoutes,
    ...legalRoutes,
  ];
}
