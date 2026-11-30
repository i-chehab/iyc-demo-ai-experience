import { COPY } from "@/content/copy";
import { DOCS } from "@/content/site/docs";
import { KB, PASSAGES, passageLabel, type Lang } from "@/content/kb";
import { CtaPanel } from "@/components/Sections";
import { PageHero, Shell } from "@/components/Shell";
import { LIBRARY_STATS } from "@/components/site/Diagrams";
import { QuestionLog } from "@/components/site/Previews";
import { B, COVERAGE_THRESHOLD, K1, SCORE_THRESHOLD, SECOND_RATIO, W_HEADING, W_TITLE, answer } from "@/lib/retrieval";
import { CONCEPTS } from "@/lib/text";
import { CATEGORY_DEFS, SLA_TEXT, URGENT_WORDS } from "@/lib/triage";
import { demoAsk, href } from "@/lib/routes";
import { localeOf, pageMetadata } from "@/lib/meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await localeOf(params), "docs");
}

const pct = (n: number) => `${Math.round(n * 100)}%`;
const isAr = (w: string) => /[؀-ۿ]/.test(w);
const inLang = (w: string, l: Lang) => (l === "ar" ? isAr(w) : !isAr(w));

const WORKED: Record<Lang, string[]> = {
  en: ["How long is the warranty on chairs?", "Do you deliver on weekends?", "What is the parental leave policy?"],
  ar: ["ما مدة الضمان على الكراسي؟", "هل توصلون في عطلة نهاية الأسبوع؟", "ما سياسة إجازة الأبوة؟"],
};
const EXAMPLES: Record<Lang, string[]> = {
  en: [
    "How long does delivery take?",
    "How do I correct the company name on an invoice?",
    "What payment terms do business accounts get?",
    "Can you take away our old furniture?",
    "Is my question sent to a server?",
    "Do you sell cars?",
  ],
  ar: [
    "كم تستغرق مدة التوصيل؟",
    "كيف أصحح اسم الشركة في الفاتورة؟",
    "ما شروط الدفع لحسابات الشركات؟",
    "هل يمكنكم استلام أثاثنا القديم؟",
    "هل يُرسل سؤالي إلى خادم؟",
    "هل تبيعون السيارات؟",
  ],
};
const SYN_SAMPLE = ["deliver", "warranty", "invoice", "cost"];

export default async function DocsPage({ params }: Props) {
  const locale = await localeOf(params);
  const D = DOCS[locale];
  const C = COPY[locale];
  const sec = D.sections;
  const toc = (Object.keys(sec) as (keyof typeof sec)[]).map((k) => ({ id: k === "start" ? "getting-started" : k, t: sec[k] }));
  const id = (k: keyof typeof sec) => (k === "start" ? "getting-started" : k);

  return (
    <Shell locale={locale} page="docs">
      <PageHero kicker={D.kicker} title={D.title} lede={D.lede} />

      <div className="wrap docs-layout">
        <nav className="docs-toc" aria-labelledby="toc-title">
          <h2 id="toc-title" className="docs-toc-title mono">{D.toc}</h2>
          <ol>
            {toc.map((t) => (
              <li key={t.id}><a href={`#${t.id}`}>{t.t}</a></li>
            ))}
          </ol>
        </nav>

        <div className="docs-body">
          <section id={id("start")} className="doc-sec" aria-labelledby="start-h">
            <h2 id="start-h" className="doc-h">{sec.start}</h2>
            <ol className="steps">
              {D.start.map((s) => (
                <li key={s.t}>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </li>
              ))}
            </ol>
            <p className="fine-print">{D.startLinks}</p>
            <p>
              <a className="btn-ink" href={href(locale, "demo")}>{C.hero.primary}</a>
            </p>
          </section>

          <section id={id("matching")} className="doc-sec" aria-labelledby="matching-h">
            <h2 id="matching-h" className="doc-h">{sec.matching}</h2>
            {D.matching.map((p) => <p key={p}>{p}</p>)}
            <h3 className="sub-h">{D.synonymsLabel}</h3>
            <dl className="syn-list">
              {SYN_SAMPLE.map((k) => (
                <div key={k}>
                  <dt className="mono" dir="ltr">§{k}</dt>
                  <dd>
                    {CONCEPTS[k]!.filter((w) => !isAr(w)).slice(0, 6).map((w) => <code key={w} lang="en" dir="ltr">{w}</code>)}
                    {CONCEPTS[k]!.filter(isAr).slice(0, 5).map((w) => <code key={w} lang="ar" dir="rtl">{w}</code>)}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="fine-print">{D.synonymsCount(Object.keys(CONCEPTS).length)}</p>
          </section>

          <section id={id("library")} className="doc-sec" aria-labelledby="library-h">
            <h2 id="library-h" className="doc-h">{sec.library}</h2>
            <p>{D.libraryLede(LIBRARY_STATS.docs, LIBRARY_STATS.passages)}</p>
            <div className="table-scroll" role="region" aria-labelledby="library-h" tabIndex={0}>
              <table className="compare doc-table" data-testid="library-table">
                <thead>
                  <tr>{D.libraryCols.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {KB.map((d) => (
                    <tr key={d.id}>
                      <th scope="row"><a className="mono" href={`/${locale}/demo/#${d.id}`} dir="ltr">{d.code}</a></th>
                      <td>{d.title[locale]}</td>
                      <td className="num">{d.passages.length}</td>
                      <td><a href={demoAsk(locale, d.question[locale])}>{d.question[locale]}</a></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">{D.libraryTotal}</th>
                    <td>{KB.length}</td>
                    <td className="num" data-testid="passage-total">{PASSAGES.length}</td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section id={id("citations")} className="doc-sec" aria-labelledby="citations-h">
            <h2 id="citations-h" className="doc-h">{sec.citations}</h2>
            {D.citations.map((p) => <p key={p}>{p}</p>)}
          </section>

          <section id={id("scoring")} className="doc-sec" aria-labelledby="scoring-h">
            <h2 id="scoring-h" className="doc-h">{sec.scoring}</h2>
            <p>{D.scoringIntro}</p>
            <h3 className="sub-h">{D.scoringParams}</h3>
            <dl className="spec-table spec-compact">
              <div><dt>{D.paramRows.k1}</dt><dd className="mono">{K1}</dd></div>
              <div><dt>{D.paramRows.b}</dt><dd className="mono">{B}</dd></div>
              <div><dt>{D.paramRows.title}</dt><dd className="mono">×{W_TITLE}</dd></div>
              <div><dt>{D.paramRows.heading}</dt><dd className="mono">×{W_HEADING}</dd></div>
              <div><dt>{D.paramRows.body}</dt><dd className="mono">×1</dd></div>
            </dl>
            <p>{D.gateIntro}</p>
            <dl className="gate-list">
              <div>
                <dt>{D.gateRows.coverage} <span className="mono gate-v" dir="ltr">≥ {pct(COVERAGE_THRESHOLD)}</span></dt>
                <dd>{D.gateRows.coverageD}</dd>
              </div>
              <div>
                <dt>{D.gateRows.score} <span className="mono gate-v" dir="ltr">≥ {SCORE_THRESHOLD}</span></dt>
                <dd>{D.gateRows.scoreD}</dd>
              </div>
              <div>
                <dt>{D.gateRows.second} <span className="mono gate-v" dir="ltr">≥ {pct(SECOND_RATIO)}</span></dt>
                <dd>{D.gateRows.secondD}</dd>
              </div>
            </dl>
            <p>{D.gateRule}</p>
            <h3 className="sub-h">{D.workedTitle}</h3>
            <div className="table-scroll" role="region" aria-label={D.workedTitle} tabIndex={0}>
              <table className="compare doc-table">
                <thead>
                  <tr>{D.workedCols.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {WORKED[locale].map((q) => {
                    const a = answer(q);
                    return (
                      <tr key={q} data-kind={a.kind}>
                        <th scope="row"><a href={demoAsk(locale, q)}>{q}</a></th>
                        <td className="num mono" dir="ltr">{pct(a.topCoverage)}</td>
                        <td className="num mono" dir="ltr">{a.topScore.toFixed(2)}</td>
                        <td>
                          {a.kind === "answer" ? (
                            <span className="tag tag-real">{D.answeredLabel} <bdi className="mono">{passageLabel(a.sources[0]!.passageId)}</bdi></span>
                          ) : (
                            <span className="tag tag-none">{D.declinedLabel}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section id={id("workflow")} className="doc-sec" aria-labelledby="workflow-h">
            <h2 id="workflow-h" className="doc-h">{sec.workflow}</h2>
            <p>{D.wfIntro}</p>
            <div className="table-scroll" role="region" aria-labelledby="workflow-h" tabIndex={0}>
              <table className="compare doc-table">
                <thead>
                  <tr>{D.wfCols.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {CATEGORY_DEFS.map((c) => (
                    <tr key={c.id}>
                      <th scope="row">{C.workflow.queues[c.id]}</th>
                      <td className="mono" dir="ltr">{c.docs.map((d) => d.toUpperCase()).join(", ")}</td>
                      <td>
                        {Object.entries(c.words)
                          .filter(([w]) => inLang(w, locale))
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 5)
                          .map(([w, n]) => (
                            <code key={w} className="kw">{w} <span className="muted" dir="ltr">{n}</span></code>
                          ))}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">{C.workflow.queues.general}</th>
                    <td className="mono">—</td>
                    <td>{locale === "ar" ? "أي رسالة لا تبلغ أعلى درجاتها 1.5" : "Any message whose top score is below 1.5"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ul className="check-list">
              {D.wfRules.map((r) => <li key={r}>{r}</li>)}
            </ul>
            <div className="two-col">
              <div>
                <h3 className="sub-h">{D.urgentLabel}</h3>
                <p className="kw-wrap">
                  {URGENT_WORDS.filter((w) => inLang(w, locale)).map((w) => <code key={w} className="kw">{w}</code>)}
                </p>
              </div>
              <div>
                <h3 className="sub-h">{D.slaLabel}</h3>
                <dl className="spec-table spec-compact">
                  {(["high", "medium", "low"] as const).map((p) => (
                    <div key={p}>
                      <dt>{C.workflow.priority[p]}</dt>
                      <dd>{SLA_TEXT[locale][p]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          <section id={id("limits")} className="doc-sec" aria-labelledby="limits-h">
            <h2 id="limits-h" className="doc-h">{sec.limits}</h2>
            <ul className="x-list">
              {D.limits.map((l) => <li key={l}>{l}</li>)}
            </ul>
          </section>

          <section id={id("examples")} className="doc-sec" aria-labelledby="examples-h">
            <h2 id="examples-h" className="doc-h">{sec.examples}</h2>
            <p>{D.examplesLede}</p>
            <QuestionLog locale={locale} qs={EXAMPLES[locale]} answeredLabel={D.answeredLabel} declinedLabel={D.declinedLabel} />
          </section>

          <section id={id("faq")} className="doc-sec" aria-labelledby="faq-h">
            <h2 id="faq-h" className="doc-h">{sec.faq}</h2>
            <div className="faq">
              {D.faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section id={id("local")} className="doc-sec" aria-labelledby="local-h">
            <h2 id="local-h" className="doc-h">{sec.local}</h2>
            <p>{D.localLede}</p>
            <pre className="code-block" dir="ltr"><code>{`pnpm install --frozen-lockfile
pnpm build          # static export to ./out
pnpm start          # http://127.0.0.1:4178
pnpm test           # unit + Playwright suites (after build)`}</code></pre>
            <p className="fine-print">{D.localNote}</p>
          </section>
        </div>
      </div>

      <section className="section section-tight" aria-label={COPY[locale].business.ctaTitle}>
        <div className="wrap">
          <CtaPanel locale={locale} title={COPY[locale].business.ctaTitle} text={COPY[locale].business.ctaText} />
        </div>
      </section>
    </Shell>
  );
}
