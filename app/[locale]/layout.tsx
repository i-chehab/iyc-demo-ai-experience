import type { Metadata, Viewport } from "next";
import "../fonts";
import "../globals.css";
import { LOCALES } from "@/content/copy";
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

// Per-page titles, descriptions, canonical and Open Graph URLs come from each
// page's generateMetadata (src/lib/meta.ts). The layout only sets shared items.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Quirell (IYC concept)",
  robots: { index: false, follow: false },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192" }], apple: "/apple-icon.png" },
  manifest: "/manifest.webmanifest",
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
