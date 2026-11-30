import { COPY, CTA_URL } from "@/content/copy";
import type { Lang } from "@/content/kb";
import { CHROME } from "@/content/site/chrome";
import { LangSwitch } from "@/components/LangSwitch";
import { Mark } from "@/components/Mark";
import { SLUG, href, otherLocale, type PageId } from "@/lib/routes";

const NAV: Exclude<PageId, "home" | "demo">[] = ["product", "use-cases", "docs", "security", "about"];

/**
 * Site header. Plain <a> links (full page loads): informational pages never
 * prefetch the demo route or its engine. The mobile menu is a native
 * <details> disclosure, so it works without JavaScript.
 */
export function Header({ locale, page }: { locale: Lang; page: PageId }) {
  const C = COPY[locale];
  const S = CHROME[locale];
  const to = otherLocale(locale);
  const links = NAV.map((p) => (
    <li key={p}>
      <a href={href(locale, p)} aria-current={p === page ? "page" : undefined}>
        {S.nav[p]}
      </a>
    </li>
  ));
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href={href(locale, "home")} aria-label={`${C.brand} — ${C.brandSub}`} aria-current={page === "home" ? "page" : undefined}>
          <Mark />
          <span className="brand-name">{C.brand}</span>
          <span className="brand-sub">{C.brandSub}</span>
        </a>
        <nav className="main-nav" aria-label={S.navLabel}>
          <ul>{links}</ul>
        </nav>
        <div className="header-tools">
          <LangSwitch to={to} path={SLUG[page]} label={C.langSwitch.label} aria={C.langSwitch.aria} />
          <a className="btn-ink btn-sm header-demo" href={href(locale, "demo")} aria-current={page === "demo" ? "page" : undefined}>
            {S.tryDemo}
          </a>
          <a className="btn-quiet btn-sm header-cta" href={CTA_URL} target="_blank" rel="noopener">
            {C.ctaShort}
            <span className="sr-only"> {C.newTab}</span>
          </a>
          <details className="nav-menu">
            <summary className="nav-menu-btn">
              <span aria-hidden="true" className="burger" />
              {S.menu}
            </summary>
            <nav className="nav-menu-panel" aria-label={S.navLabel}>
              <ul>
                <li>
                  <a href={href(locale, "home")} aria-current={page === "home" ? "page" : undefined}>
                    {S.breadcrumbHome}
                  </a>
                </li>
                {links}
                <li>
                  <a href={href(locale, "demo")} aria-current={page === "demo" ? "page" : undefined}>
                    {S.nav.demo}
                  </a>
                </li>
                <li>
                  <a href={CTA_URL} target="_blank" rel="noopener">
                    {C.ctaShort} <span aria-hidden="true">↗</span>
                    <span className="sr-only"> {C.newTab}</span>
                  </a>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

/**
 * Bilingual disclosure: always shows both languages, page language first.
 * Narrow screens show a shorter sentence per language (still both languages).
 */
export function Disclosure({ locale }: { locale: Lang }) {
  const order: Lang[] = [locale, otherLocale(locale)];
  return (
    <aside className="disclosure" aria-label={COPY[locale].disclosure.label}>
      <div className="wrap disclosure-row">
        {order.map((l, i) => (
          <p key={l} lang={l} dir={l === "ar" ? "rtl" : "ltr"} className={i === 0 ? "disc-primary" : "disc-secondary"}>
            <span className="disc-tag">{COPY[l].disclosure.tag}</span> <span className="disc-long">{COPY[l].disclosure.text}</span>
            <span className="disc-short">{COPY[l].disclosure.short}</span>
          </p>
        ))}
      </div>
    </aside>
  );
}

export function SectionHead({ id, kicker, title, lede, extra }: { id: string; kicker: string; title: string; lede?: string; extra?: React.ReactNode }) {
  return (
    <header className="section-head">
      <p className="kicker mono">{kicker}</p>
      <h2 id={`${id}-title`} className="section-title">
        {title}
      </h2>
      {lede && <p className="section-lede">{lede}</p>}
      {extra}
    </header>
  );
}

export function Method({ locale }: { locale: Lang }) {
  const t = COPY[locale].method;
  const S = CHROME[locale];
  return (
    <section id="method" className="section" aria-labelledby="method-title">
      <div className="wrap">
        <SectionHead id="method" kicker={t.kicker} title={t.title} />
        <ol className="method-steps">
          {t.steps.map((s, i) => (
            <li key={s.t} className="method-step">
              <span className="method-n" aria-hidden="true">{i + 1}</span>
              <h3 className="method-t">{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="limits">
          <h3 className="limits-title">{t.limitsTitle}</h3>
          <ul>
            {t.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="limits-more">
            <a className="link-arrow" href={href(locale, "docs")}>
              {S.nav.docs}
            </a>{" "}
            <a className="link-arrow" href={href(locale, "security")}>
              {S.nav.security}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

/** Closing call to action shared by pages. External link only to the IYC site. */
export function CtaPanel({ locale, title, text }: { locale: Lang; title: string; text: string }) {
  const C = COPY[locale];
  return (
    <div className="cta-panel">
      <div>
        <h2 className="cta-title">{title}</h2>
        <p>{text}</p>
      </div>
      <a className="btn-amber btn-lg" href={CTA_URL} target="_blank" rel="noopener">
        {C.cta}
        <span aria-hidden="true" className="arrow"> ↗</span>
        <span className="sr-only"> {C.newTab}</span>
      </a>
    </div>
  );
}

export function Footer({ locale, page }: { locale: Lang; page: PageId }) {
  const C = COPY[locale];
  const S = CHROME[locale];
  const F = S.footer;
  const to = otherLocale(locale);
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <a className="footer-brand" href={href(locale, "home")}>
              <Mark size={26} />
              <span>{C.brand}</span>
            </a>
            <p className="footer-tagline">{F.tagline}</p>
          </div>
          <nav className="footer-nav" aria-label={F.product}>
            <h2 className="footer-h">{F.product}</h2>
            <ul>
              <li><a href={href(locale, "product")}>{S.nav.product}</a></li>
              <li><a href={href(locale, "use-cases")}>{S.nav["use-cases"]}</a></li>
              <li><a href={href(locale, "demo")}>{S.nav.demo}</a></li>
              <li><a href={href(locale, "demo", "#library")}>{F.librarySample}</a></li>
            </ul>
          </nav>
          <nav className="footer-nav" aria-label={F.resources}>
            <h2 className="footer-h">{F.resources}</h2>
            <ul>
              <li><a href={href(locale, "docs", "#getting-started")}>{F.gettingStarted}</a></li>
              <li><a href={href(locale, "docs", "#scoring")}>{F.glossary}</a></li>
              <li><a href={href(locale, "docs", "#faq")}>{F.faq}</a></li>
              <li><a href={href(locale, "security")}>{S.nav.security}</a></li>
            </ul>
          </nav>
          <nav className="footer-nav" aria-label={F.iyc}>
            <h2 className="footer-h">{F.iyc}</h2>
            <ul>
              <li><a href={href(locale, "about")}>{S.nav.about}</a></li>
              <li>
                <a href={CTA_URL} target="_blank" rel="noopener">
                  {F.inquiry} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> {C.newTab}</span>
                </a>
              </li>
              <li>
                <span className="footer-lang-label">{F.language}: </span>
                <LangSwitch to={to} path={SLUG[page]} label={C.langSwitch.label} className="footer-lang" />
              </li>
            </ul>
          </nav>
        </div>
        <div className="footer-base">
          <p>{F.lastLine}</p>
          <p className="muted">{F.fonts}</p>
          <a href="#top" className="link-arrow">{F.top}</a>
        </div>
      </div>
    </footer>
  );
}
