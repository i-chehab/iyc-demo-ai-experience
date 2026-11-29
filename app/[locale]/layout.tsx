import type { Metadata, Viewport } from "next";
import "../fonts";
import "../globals.css";
import { COPY, LOCALES } from "@/content/copy";
import type { Lang } from "@/content/kb";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4F0E8",
  colorScheme: "light",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Lang };
  const C = COPY[locale];
  const og = `/og-${locale}.png`;
  return {
    metadataBase: new URL(SITE_URL),
    title: C.meta.title,
    description: C.meta.description,
    applicationName: "Orrery (IYC concept demo)",
    robots: { index: false, follow: false },
    alternates: {
      canonical: `/${locale}/`,
      languages: { en: "/en/", ar: "/ar/", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      title: C.meta.title,
      description: C.meta.description,
      url: `/${locale}/`,
      siteName: "IYC concept demo",
      locale: locale === "ar" ? "ar" : "en",
      alternateLocale: locale === "ar" ? ["en"] : ["ar"],
      images: [{ url: og, width: 1200, height: 630, alt: C.meta.ogAlt }],
    },
    twitter: { card: "summary_large_image", title: C.meta.title, description: C.meta.description, images: [og] },
    icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192" }], apple: "/apple-icon.png" },
    manifest: "/manifest.webmanifest",
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
