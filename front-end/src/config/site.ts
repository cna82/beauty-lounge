export const siteConfig = {
  name: "بیوتی لانژ",
  description: "کلینیک زیبایی بیوتی لانژ",
  url: "https://beautylounge.ir",
  /** The three confirmed service lines. */
  serviceLines: [
    { key: "laser", title: "لاین لیزر" },
    { key: "doctor", title: "لاین دکتر" },
    { key: "slimming", title: "لاین لاغری" },
  ],
} as const;

export type ServiceLineKey = (typeof siteConfig.serviceLines)[number]["key"];
