import type { Lang } from "@/content/kb";

/** Every page of the site, per locale. The slug is the path below /{locale}/. */
export const PAGES = ["home", "product", "use-cases", "docs", "security", "about", "demo"] as const;
export type PageId = (typeof PAGES)[number];

export const SLUG: Record<PageId, string> = {
  home: "",
  product: "product/",
  "use-cases": "use-cases/",
  docs: "docs/",
  security: "security/",
  about: "about/",
  demo: "demo/",
};

/** Site-relative href for a page in a locale, e.g. href("ar", "docs") → "/ar/docs/". */
export function href(locale: Lang, page: PageId, hash = ""): string {
  return `/${locale}/${SLUG[page]}${hash}`;
}

/** Demo deep link that asks a question once on load (see Assistant). */
export function demoAsk(locale: Lang, q: string): string {
  return `/${locale}/demo/?q=${encodeURIComponent(q)}`;
}

export const otherLocale = (l: Lang): Lang => (l === "en" ? "ar" : "en");

/** "Forward" arrow for the reading direction (→ in English, ← in Arabic). */
export const fwd = (l: Lang): string => (l === "ar" ? "←" : "→");
