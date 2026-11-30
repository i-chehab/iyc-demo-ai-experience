import { PRODUCT } from "@/content/site/product";
import { CHROME } from "@/content/site/chrome";
import { CtaPanel } from "@/components/Sections";
import { PageHero, Shell } from "@/components/Shell";
import { Capture } from "@/components/site/Capture";
import { LIBRARY_STATS, Label, StaticKnowledgeMap } from "@/components/site/Diagrams";
import { B, COVERAGE_THRESHOLD, K1, SCORE_THRESHOLD, SECOND_RATIO } from "@/lib/retrieval";
import { CATEGORY_DEFS } from "@/lib/triage";
import { CONCEPTS } from "@/lib/text";
import { href } from "@/lib/routes";
import { localeOf, pageMetadata } from "@/lib/meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await localeOf(params), "product");
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default async function ProductPage({ params }: Props) {
  const locale = await localeOf(params);
  const P = PRODUCT[locale];
  const S = CHROME[locale];
  const R = P.specRows;
  const spec: [string, string][] = [
    [R.docs, String(LIBRARY_STATS.docs)],
    [R.passages, String(LIBRARY_STATS.passages)],
    [R.languages, R.languagesV],
    [R.ranking, `BM25 (k1 ${K1}, b ${B})`],
    [R.gate, R.gateV(pct(COVERAGE_THRESHOLD), String(SCORE_THRESHOLD))],
    [R.second, R.secondV(pct(SECOND_RATIO))],
    [R.queues, R.queuesV(CATEGORY_DEFS.length)],
    [R.synonyms, String(Object.keys(CONCEPTS).length)],
    [R.network, R.networkV],
    [R.storage, R.storageV],
  ];
  return (
    <Shell locale={locale} page="product">
      <PageHero kicker={P.kicker} title={P.title} lede={P.lede}>
        <nav className="jump" aria-label={P.capsTitle}>
          <ul>
            {P.caps.map((c) => (
              <li key={c.id}><a href={`#${c.id}`}>{c.t}</a></li>
            ))}
            <li><a href="#specs">{P.specTitle}</a></li>
            <li><a href="#future">{P.futureTitle}</a></li>
          </ul>
        </nav>
      </PageHero>

      <section className="section" aria-labelledby="caps-title">
        <div className="wrap">
          <h2 id="caps-title" className="sr-only">{P.capsTitle}</h2>
          <div className="feature-list">
            {P.caps.map((c, i) => (
              <article key={c.id} id={c.id} className={`feature${i % 2 ? " is-rev" : ""}`} aria-labelledby={`${c.id}-t`}>
                <div className="feature-copy">
                  <p className="kicker mono">
                    {String(i + 1).padStart(2, "0")} · <Label kind="real">{P.inDemo}</Label>
                  </p>
                  <h3 id={`${c.id}-t`} className="feature-t">{c.t}</h3>
                  <p className="feature-d">{c.d}</p>
                  <p>
                    <a className="link-arrow" href={href(locale, "demo", c.id === "workflow" ? "#workflow" : "#assistant")}>
                      {S.tryDemo}
                    </a>
                  </p>
                </div>
                <div className="feature-figure">
                  <Capture locale={locale} id={c.shot} alt={c.alt} caption={locale === "ar" ? "لقطة من العرض التفاعلي (بيانات خيالية)" : "Capture of the interactive demo (fictional data)"} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-paper2" aria-labelledby="library-t">
        <div className="wrap split">
          <div className="split-copy">
            <p className="kicker mono"><Label kind="real">{P.inDemo}</Label></p>
            <h2 id="library-t" className="section-title">{P.libraryTitle}</h2>
            <p className="section-lede">{P.libraryText}</p>
            <h3 className="sub-h">{P.accessTitle}</h3>
            <p>{P.accessText}</p>
          </div>
          <div className="split-figure">
            <StaticKnowledgeMap locale={locale} idPrefix="product-map" />
          </div>
        </div>
      </section>

      <section id="specs" className="section" aria-labelledby="specs-title">
        <div className="wrap split split-wide">
          <div className="split-copy">
            <h2 id="specs-title" className="section-title">{P.specTitle}</h2>
            <p className="section-lede">{P.specNote}</p>
          </div>
          <dl className="spec-table">
            {spec.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section section-paper2" aria-labelledby="compare-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="compare-title" className="section-title">{P.compareTitle}</h2>
            <p className="section-lede">{P.compareLede}</p>
          </header>
          <div className="table-scroll" role="region" aria-labelledby="compare-title" tabIndex={0}>
            <table className="compare">
              <thead>
                <tr>
                  {P.compareCols.map((c, i) => (
                    <th key={c} scope="col" className={i === 2 ? "col-future" : undefined}>
                      {c}
                      {i === 2 ? <> <Label kind="ill">{S.illustrative}</Label></> : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {P.compare.map((r) => (
                  <tr key={r[0]}>
                    <th scope="row">{r[0]}</th>
                    <td>{r[1]}</td>
                    <td className="col-future">{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="future" className="section" aria-labelledby="future-title">
        <div className="wrap prose-grid">
          <div className="prose-h">
            <p className="kicker mono"><Label kind="ill">{S.illustrative}</Label></p>
            <h2 id="future-title" className="section-title">{P.futureTitle}</h2>
            <p className="section-lede">{P.futureLede}</p>
          </div>
          <ul className="future-list prose">
            {P.future.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-tight" aria-label={P.ctaTitle}>
        <div className="wrap">
          <CtaPanel locale={locale} title={P.ctaTitle} text={P.ctaText} />
        </div>
      </section>
    </Shell>
  );
}
