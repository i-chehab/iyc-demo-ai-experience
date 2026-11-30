import type { Lang } from "@/content/kb";
import { CHROME } from "@/content/site/chrome";
import { Disclosure, Footer, Header } from "@/components/Sections";
import type { PageId } from "@/lib/routes";

/** Page frame shared by every localized page: skip link, header, disclosure, main, footer. */
export function Shell({ locale, page, skipTo = "main", skipLabel, children }: { locale: Lang; page: PageId; skipTo?: string; skipLabel?: string; children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link" href={`#${skipTo}`}>
        {skipLabel ?? CHROME[locale].skipMain}
      </a>
      <div id="top" />
      <Header locale={locale} page={page} />
      <Disclosure locale={locale} />
      <main id="main" tabIndex={-1} data-page={page}>
        {children}
      </main>
      <Footer locale={locale} page={page} />
    </>
  );
}

/** Small page heading block used by informational pages (one h1 per page). */
export function PageHero({ kicker, title, lede, children, aside }: { kicker: string; title: string; lede: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <div className={`wrap page-hero-grid${aside ? " has-aside" : ""}`}>
        <div className="page-hero-copy">
          <p className="kicker mono">{kicker}</p>
          <h1 id="page-title" className="page-title">
            {title}
          </h1>
          <p className="page-lede">{lede}</p>
          {children}
        </div>
        {aside ? <div className="page-hero-aside">{aside}</div> : null}
      </div>
    </section>
  );
}
