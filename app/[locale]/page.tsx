import { SAMPLE_INQUIRIES } from "@/content/copy";
import { HOME } from "@/content/site/pages";
import { CtaPanel } from "@/components/Sections";
import { PageHero, Shell } from "@/components/Shell";
import { Flow, LIBRARY_STATS, StaticKnowledgeMap } from "@/components/site/Diagrams";
import { AnswerPreview, TicketPreviewStatic } from "@/components/site/Previews";
import { answer } from "@/lib/retrieval";
import { demoAsk, href, fwd } from "@/lib/routes";
import { localeOf, pageMetadata } from "@/lib/meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await localeOf(params), "home");
}

/**
 * Legacy links: before the multi-page site, the demo lived at /{locale}/ with
 * #assistant, #workflow, #method, #library, #kb-xx-y and ?q= deep links. Those
 * are forwarded to /{locale}/demo/ (and #business to the use-cases page) before
 * the home page paints. Static script, no user input is interpolated.
 */
const LEGACY = `(function(){try{var h=location.hash.slice(1),s=location.search;if(/(^|[?&])q=/.test(s)||/^(assistant|workflow|method|library|kb-\\d{2}(-\\d+)?)$/.test(h)){location.replace("demo/"+s+location.hash)}else if(h==="business"){location.replace("use-cases/")}}catch(e){}})();`;

export default async function HomePage({ params }: Props) {
  const locale = await localeOf(params);
  const H = HOME[locale];
  const cited = answer(H.previewQ).sources.map((s) => s.docId);
  const flow = H.flow.map((f, i) => (i === 0 ? { ...f, tag: locale === "ar" ? `${LIBRARY_STATS.docs} مستندات · ${LIBRARY_STATS.passages} فقرة` : `${LIBRARY_STATS.docs} documents · ${LIBRARY_STATS.passages} passages` } : f));
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: LEGACY }} />
      <Shell locale={locale} page="home">
        <PageHero
          kicker={H.kicker}
          title={H.title}
          lede={H.lede}
          aside={
            <div className="home-preview" aria-label={H.previewLabel} role="group">
              <AnswerPreview locale={locale} q={H.previewQ} compact headingLevel={2} />
            </div>
          }
        >
          <div className="hero-actions">
            <a className="btn-ink btn-lg" href={href(locale, "demo")}>
              {H.primary}
            </a>
            <a className="btn-quiet btn-lg" href={href(locale, "docs")}>
              {H.secondary}
            </a>
          </div>
          <dl className="facts facts-inline">
            {H.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </PageHero>

        <section className="section" aria-labelledby="flow-title">
          <div className="wrap">
            <header className="section-head">
              <p className="kicker mono">{H.flowKicker}</p>
              <h2 id="flow-title" className="section-title">{H.flowTitle}</h2>
              <p className="section-lede">{H.flowLede}</p>
            </header>
            <Flow steps={flow} label={H.flowKicker} />
          </div>
        </section>

        <section className="section section-paper2" aria-labelledby="action-title">
          <div className="wrap split">
            <div className="split-copy">
              <p className="kicker mono">{H.actionKicker}</p>
              <h2 id="action-title" className="section-title">{H.actionTitle}</h2>
              <p className="section-lede">{H.actionLede}</p>
              <ul className="check-list">
                {H.actionPoints.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p>
                <a className="link-arrow" href={href(locale, "product")}>{H.actionLink}</a>
              </p>
            </div>
            <div className="split-figure">
              <TicketPreviewStatic locale={locale} text={SAMPLE_INQUIRIES.find((s) => s.lang === locale)!.text} />
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="uses-title">
          <div className="wrap">
            <header className="section-head">
              <p className="kicker mono">{H.usesKicker}</p>
              <h2 id="uses-title" className="section-title">{H.usesTitle}</h2>
            </header>
            <ol className="use-rows">
              {H.uses.map((u, i) => (
                <li key={u.id} className="use-row">
                  <span className="use-n mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="use-row-t">
                    <a href={href(locale, "use-cases", `#${u.id}`)}>{u.t}</a>
                  </h3>
                  <p className="use-row-d">{u.d}</p>
                  {u.q ? (
                    <a className="use-row-q" href={demoAsk(locale, u.q)}>
                      <span className="mono" aria-hidden="true">Q</span> <span dir="auto">{u.q}</span>
                    </a>
                  ) : (
                    <a className="use-row-q" href={href(locale, "demo", "#workflow")}>
                      <span className="mono" aria-hidden="true">{fwd(locale)}</span> {locale === "ar" ? "صنّف استفسارًا نموذجيًا" : "Classify a sample inquiry"}
                    </a>
                  )}
                </li>
              ))}
            </ol>
            <p className="section-more">
              <a className="link-arrow" href={href(locale, "use-cases")}>{H.usesMore}</a>
            </p>
          </div>
        </section>

        <section className="section section-paper2" aria-labelledby="honest-title">
          <div className="wrap split split-rev">
            <div className="split-copy">
              <p className="kicker mono">{H.honestKicker}</p>
              <h2 id="honest-title" className="section-title">{H.honestTitle}</h2>
              <p className="section-lede">{H.honestLede}</p>
              <ul className="check-list">
                {H.honestList.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="split-figure">
              <AnswerPreview locale={locale} q={H.honestQ} compact />
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="map-title">
          <div className="wrap split">
            <div className="split-copy">
              <p className="kicker mono">{H.mapKicker}</p>
              <h2 id="map-title" className="section-title">{H.mapTitle}</h2>
              <p className="section-lede">{H.mapLede}</p>
              <p>
                <a className="link-arrow" href={href(locale, "demo", "#library")}>{H.mapLink}</a>
              </p>
            </div>
            <div className="split-figure">
              <StaticKnowledgeMap locale={locale} highlight={cited} idPrefix="home-map" />
            </div>
          </div>
        </section>

        <section className="section section-tight" aria-labelledby="sec-title">
          <div className="wrap">
            <div className="note-panel">
              <p className="kicker mono">{H.secKicker}</p>
              <h2 id="sec-title" className="note-title">{H.secTitle}</h2>
              <p>{H.secText}</p>
              <p>
                <a className="link-arrow" href={href(locale, "security")}>{H.secLink}</a>
              </p>
            </div>
            <CtaPanel locale={locale} title={H.ctaTitle} text={H.ctaText} />
          </div>
        </section>
      </Shell>
    </>
  );
}
