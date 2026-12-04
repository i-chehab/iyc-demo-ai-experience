import type { Metadata } from "next";
import type { Lang } from "@/content/kb";
import { CHROME } from "@/content/site/chrome";
import { SITE_URL } from "@/lib/site";
import { SLUG, type PageId } from "@/lib/routes";

/** Distinct, localized metadata per page: title, description, canonical, hreflang and Open Graph. */
export function pageMetadata(locale: Lang, page: PageId): Metadata {
  const m = CHROME[locale].meta[page];
  const path = `/${locale}/${SLUG[page]}`;
  const og = `/og-${locale}.png`;
  return {
    metadataBase: new URL(SITE_URL),
    title: m.title,
    description: m.description,
    robots: { index: false, follow: false },
    alternates: {
      canonical: path,
      languages: { en: `/en/${SLUG[page]}`, ar: `/ar/${SLUG[page]}`, "x-default": page === "home" ? "/" : `/en/${SLUG[page]}` },
    },
    openGraph: {
      type: "website",
      title: m.title,
      description: m.description,
      url: path,
      siteName: "Quirell · IYC self-initiated concept",
      locale: locale === "ar" ? "ar" : "en",
      alternateLocale: locale === "ar" ? ["en"] : ["ar"],
      images: [{ url: og, width: 1200, height: 630, alt: locale === "ar" ? "مساعد Quirell المعرفي — مفهوم من IYC" : "Quirell knowledge assistant — IYC concept" }],
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [og] },
  };
}

export async function localeOf(params: Promise<{ locale: string }>): Promise<Lang> {
  const { locale } = await params;
  return locale === "ar" ? "ar" : "en";
}
