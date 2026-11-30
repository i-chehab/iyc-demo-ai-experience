import { COPY, CTA_URL } from "@/content/copy";
import { ABOUT } from "@/content/site/pages";
import { PageHero, Shell } from "@/components/Shell";
import { localeOf, pageMetadata } from "@/lib/meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await localeOf(params), "about");
}

export default async function AboutPage({ params }: Props) {
  const locale = await localeOf(params);
  const A = ABOUT[locale];
  const C = COPY[locale];
  return (
    <Shell locale={locale} page="about">
      <PageHero kicker={A.kicker} title={A.title} lede={A.lede} />

      <section className="section" aria-labelledby="why-title">
        <div className="wrap prose-grid">
          <h2 id="why-title" className="section-title prose-h">{A.whyTitle}</h2>
          <div className="prose">
            {A.why.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="company-title">
        <div className="wrap prose-grid">
          <h2 id="company-title" className="section-title prose-h">
            {A.companyTitle} <span className="tag tag-fic">{locale === "ar" ? "خيالية" : "Fictional"}</span>
          </h2>
          <div className="prose">
            {A.company.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-paper2" aria-labelledby="principles-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="principles-title" className="section-title">{A.principlesTitle}</h2>
          </header>
          <ol className="principles">
            {A.principles.map((p, i) => (
              <li key={p.t}>
                <span className="mono principle-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="not-title">
        <div className="wrap prose-grid">
          <h2 id="not-title" className="section-title prose-h">{A.notTitle}</h2>
          <ul className="x-list prose">
            {A.not.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="section section-paper2" aria-labelledby="contact-title">
        <div className="wrap split">
          <div className="split-copy">
            <p className="kicker mono">{A.contactKicker}</p>
            <h2 id="contact-title" className="section-title">{A.contactTitle}</h2>
            <p className="section-lede">{A.contactText}</p>
            <p className="contact-action">
              <a className="btn-amber btn-lg" href={CTA_URL} target="_blank" rel="noopener">
                {C.cta}
                <span aria-hidden="true" className="arrow"> ↗</span>
                <span className="sr-only"> {C.newTab}</span>
              </a>
              <span className="mono muted contact-url" dir="ltr">iyc.global</span>
            </p>
          </div>
          <div className="split-figure">
            <div className="note-panel">
              <h3 className="note-title">{A.bringTitle}</h3>
              <ul className="check-list">
                {A.bring.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tight" aria-labelledby="credits-title">
        <div className="wrap prose-grid">
          <h2 id="credits-title" className="note-title prose-h">{A.creditsTitle}</h2>
          <p className="prose muted">{A.credits}</p>
        </div>
      </section>
    </Shell>
  );
}
