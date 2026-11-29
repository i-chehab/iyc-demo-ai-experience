import { COPY, CTA_URL } from "@/content/copy";
import type { Lang } from "@/content/kb";
import { LangSwitch } from "@/components/LangSwitch";
import { Mark } from "@/components/Mark";

const other = (l: Lang): Lang => (l === "en" ? "ar" : "en");

export function Header({ locale }: { locale: Lang }) {
  const C = COPY[locale];
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href="#top" aria-label={`${C.brand} — ${C.brandSub}`}>
          <Mark />
          <span className="brand-name">{C.brand}</span>
          <span className="brand-sub">{C.brandSub}</span>
        </a>
        <nav className="main-nav" aria-label={locale === "ar" ? "التنقل الرئيسي" : "Main"}>
          <ul>
            <li><a href="#assistant">{C.nav.assistant}</a></li>
            <li><a href="#workflow">{C.nav.workflow}</a></li>
            <li><a href="#method">{C.nav.method}</a></li>
            <li><a href="#library">{C.nav.library}</a></li>
            <li><a href="#business">{C.nav.business}</a></li>
          </ul>
        </nav>
        <div className="header-tools">
          <LangSwitch to={other(locale)} label={C.langSwitch.label} aria={C.langSwitch.aria} />
          <a className="btn-ink btn-sm header-cta" href={CTA_URL} target="_blank" rel="noopener">
            {C.ctaShort}
            <span className="sr-only"> {C.newTab}</span>
          </a>
        </div>
      </div>
    </header>
  );
}

/** Bilingual disclosure: always shows both languages, page language first. */
export function Disclosure({ locale }: { locale: Lang }) {
  const order: Lang[] = [locale, other(locale)];
  return (
    <aside className="disclosure" aria-label={COPY[locale].disclosure.label}>
      <div className="wrap disclosure-row">
        {order.map((l, i) => (
          <p key={l} lang={l} dir={l === "ar" ? "rtl" : "ltr"} className={i === 0 ? "disc-primary" : "disc-secondary"}>
            <span className="disc-tag">{COPY[l].disclosure.tag}</span> {COPY[l].disclosure.text}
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
        </div>
      </div>
    </section>
  );
}

export function Business({ locale }: { locale: Lang }) {
  const C = COPY[locale];
  const t = C.business;
  return (
    <section id="business" className="section" aria-labelledby="business-title">
      <div className="wrap">
        <SectionHead id="business" kicker={t.kicker} title={t.title} lede={t.lede} />
        <ul className="use-grid">
          {t.uses.map((u, i) => (
            <li key={u.t} className="use-card">
              <span className="mono use-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3>{u.t}</h3>
              <p>{u.d}</p>
            </li>
          ))}
        </ul>
        <div className="rollout">
          <h3 className="limits-title">{t.rolloutTitle}</h3>
          <ul className="check-list">
            {t.rollout.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <div className="cta-panel">
          <div>
            <h3 className="cta-title">{t.ctaTitle}</h3>
            <p>{t.ctaText}</p>
          </div>
          <a className="btn-amber btn-lg" href={CTA_URL} target="_blank" rel="noopener">
            {C.cta}
            <span aria-hidden="true" className="arrow"> ↗</span>
            <span className="sr-only"> {C.newTab}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer({ locale }: { locale: Lang }) {
  const C = COPY[locale];
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div className="footer-brand">
          <Mark size={22} />
          <span>{C.brand}</span>
        </div>
        <div className="footer-text">
          <p>{C.footer.line}</p>
          <p className="muted">{C.footer.fonts}</p>
        </div>
        <a href="#top" className="link-arrow">{C.footer.top}</a>
      </div>
    </footer>
  );
}
