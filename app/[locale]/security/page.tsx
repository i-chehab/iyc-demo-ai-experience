import { CHROME } from "@/content/site/chrome";
import { SECURITY } from "@/content/site/security";
import { CtaPanel } from "@/components/Sections";
import { PageHero, Shell } from "@/components/Shell";
import { Label } from "@/components/site/Diagrams";
import { extractEntities } from "@/lib/triage";
import { localeOf, pageMetadata } from "@/lib/meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await localeOf(params), "security");
}

export default async function SecurityPage({ params }: Props) {
  const locale = await localeOf(params);
  const T = SECURITY[locale];
  const S = CHROME[locale];
  return (
    <Shell locale={locale} page="security">
      <PageHero kicker={T.kicker} title={T.title} lede={T.lede}>
        <nav className="jump" aria-label={T.kicker}>
          <ul>
            <li><a href="#behaviour">{T.factsTitle}</a></li>
            <li><a href="#storage">{T.storageTitle}</a></li>
            <li><a href="#masking">{T.maskTitle}</a></li>
            <li><a href="#production">{T.prodTitle}</a></li>
          </ul>
        </nav>
      </PageHero>

      <section id="behaviour" className="section" aria-labelledby="behaviour-title">
        <div className="wrap split split-wide">
          <div className="split-copy">
            <p className="kicker mono"><Label kind="real">{locale === "ar" ? "مُنفَّذ" : "Implemented"}</Label></p>
            <h2 id="behaviour-title" className="section-title">{T.factsTitle}</h2>
          </div>
          <dl className="fact-rows">
            {T.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="storage" className="section section-paper2" aria-labelledby="storage-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="storage-title" className="section-title">{T.storageTitle}</h2>
            <p className="section-lede">{T.storageLede}</p>
          </header>
          <div className="table-scroll" role="region" aria-labelledby="storage-title" tabIndex={0}>
            <table className="compare">
              <thead>
                <tr>{T.storageCols.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
              </thead>
              <tbody>
                {T.storage.map((r) => (
                  <tr key={r[0]}>
                    <th scope="row"><code dir="ltr">{r[0]}</code></th>
                    <td><code dir="ltr">{r[1]}</code></td>
                    <td>{r[2]}</td>
                    <td>{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fine-print">{T.storageNote}</p>
        </div>
      </section>

      <section id="speech" className="section" aria-labelledby="speech-title">
        <div className="wrap prose-grid">
          <h2 id="speech-title" className="section-title prose-h">{T.speechTitle}</h2>
          <ul className="check-list prose">
            {T.speech.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      <section id="masking" className="section section-paper2" aria-labelledby="masking-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="masking-title" className="section-title">{T.maskTitle}</h2>
            <p className="section-lede">{T.maskLede}</p>
          </header>
          <div className="table-scroll" role="region" aria-labelledby="masking-title" tabIndex={0}>
            <table className="compare mask-table">
              <thead>
                <tr>{T.maskCols.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
              </thead>
              <tbody>
                {T.maskExamples.map((m) => (
                  <tr key={m.input}>
                    <td dir="auto">{m.input}</td>
                    <td dir="auto" className="masked" data-testid="masked-output">{extractEntities(m.input).masked}</td>
                    <td>{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fine-print">{T.maskNote}</p>
        </div>
      </section>

      <section id="not-claimed" className="section" aria-labelledby="not-title">
        <div className="wrap prose-grid">
          <h2 id="not-title" className="section-title prose-h">{T.notTitle}</h2>
          <ul className="x-list prose">
            {T.not.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      <section id="production" className="section section-paper2" aria-labelledby="prod-title">
        <div className="wrap">
          <header className="section-head">
            <p className="kicker mono"><Label kind="ill">{S.illustrative}</Label></p>
            <h2 id="prod-title" className="section-title">{T.prodTitle}</h2>
            <p className="section-lede">{T.prodLede}</p>
          </header>
          <dl className="req-list">
            {T.prod.map((p) => (
              <div key={p.t}>
                <dt>{p.t}</dt>
                <dd>{p.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section section-tight" aria-label={T.ctaTitle}>
        <div className="wrap">
          <CtaPanel locale={locale} title={T.ctaTitle} text={T.ctaText} />
        </div>
      </section>
    </Shell>
  );
}
