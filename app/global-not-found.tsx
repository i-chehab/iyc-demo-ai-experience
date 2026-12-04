/* eslint-disable @next/next/no-html-link-for-pages -- these links cross root layouts (full page load by design) */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Not found · Quirell (IYC concept demo)", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr">
      <body>
        <main className="chooser">
          <p className="kicker mono">404</p>
          <h1 className="chooser-title">Page not found · الصفحة غير موجودة</h1>
          <ul className="chooser-links">
            <li>
              <a href="/en/" hrefLang="en" lang="en">English</a>
            </li>
            <li>
              <a href="/ar/" hrefLang="ar" lang="ar">العربية</a>
            </li>
          </ul>
        </main>
      </body>
    </html>
  );
}
