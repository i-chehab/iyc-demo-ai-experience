import type { Metadata } from "next";
import "../globals.css";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Quirell · IYC concept demo",
  description: "Choose a language: English or Arabic.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/", languages: { en: "/en/", ar: "/ar/", "x-default": "/" } },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
