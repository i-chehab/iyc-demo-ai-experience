import { CHROME } from "@/content/site/chrome";
import { USE_CASES } from "@/content/site/product";
import { findPassage, passageLabel } from "@/content/kb";
import { CtaPanel } from "@/components/Sections";
import { PageHero, Shell } from "@/components/Shell";
import { Label } from "@/components/site/Diagrams";
import { QuestionLog, TicketPreviewStatic } from "@/components/site/Previews";
import { answer } from "@/lib/retrieval";
import { triage } from "@/lib/triage";
import { localeOf, pageMetadata } from "@/lib/meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await localeOf(params), "use-cases");
}

export default async function UseCasesPage({ params }: Props) {
  const locale = await localeOf(params);
  const U = USE_CASES[locale];
  const S = CHROME[locale];
  return (
    <Shell locale={locale} page="use-cases">
      <PageHero kicker={U.kicker} title={U.title} lede={U.lede}>
        <nav className="jump" aria-label={U.jump}>
          <ul>
            {U.cases.map((c) => (
              <li key={c.id}><a href={`#${c.id}`}>{c.t}</a></li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {U.cases.map((c, i) => {
        const qs = c.qs?.[locale] ?? [];
        const inquiries = c.inquiries?.[locale] ?? [];
        // Passages this use case actually draws on, derived from the engine's outcomes.
        const used = Array.from(
          new Set([
            ...qs.map((q) => answer(q).sources[0]?.passageId).filter(Boolean),
            ...inquiries.map((t) => triage(t)?.grounding?.passageId).filter(Boolean),
          ] as string[]),
        );
        return (
          <section key={c.id} id={c.id} className={`section usecase${i % 2 ? " section-paper2" : ""}`} aria-labelledby={`${c.id}-title`}>
            <div className="wrap usecase-grid">
              <div className="usecase-copy">
                <p className="kicker mono">{String(i + 1).padStart(2, "0")} · {U.kicker}</p>
                <h2 id={`${c.id}-title`} className="section-title">{c.t}</h2>
                <p className="usecase-who">{c.who}</p>
                <p className="section-lede">{c.d}</p>
                <h3 className="sub-h">{U.sourcesTitle}</h3>
                <ul className="source-chips">
                  {used.map((id) => {
                    const p = findPassage(id)!;
                    return (
                      <li key={id}>
                        <a href={`/${locale}/demo/#${id}`}>
                          <bdi className="mono">{passageLabel(id)}</bdi> {p.doc.title[locale]} — {p.passage.heading[locale]}
                        </a>
                      </li>
                    );
                  })}
                </ul>
                <h3 className="sub-h">
                  {U.realTitle} <Label kind="ill">{S.illustrative}</Label>
                </h3>
                <ul className="future-list">
                  {c.real.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="usecase-evidence">
                {qs.length > 0 && (
                  <>
                    <h3 className="sub-h">
                      {U.asked} <Label kind="sim">{S.simulated}</Label>
                    </h3>
                    <QuestionLog locale={locale} qs={qs} answeredLabel={U.answered} declinedLabel={U.declined} />
                  </>
                )}
                {inquiries.length > 0 && (
                  <>
                    <h3 className="sub-h">
                      {U.asked} <Label kind="sim">{S.simulated}</Label>
                    </h3>
                    <div className="ticket-stack">
                      {inquiries.map((t) => (
                        <TicketPreviewStatic key={t} locale={locale} text={t} headingLevel={4} />
                      ))}
                    </div>
                    {c.inquiryNote ? <p className="fine-print">{c.inquiryNote}</p> : null}
                  </>
                )}
              </div>
            </div>
          </section>
        );
      })}

      <section className="section section-tight" aria-label={U.ctaTitle}>
        <div className="wrap">
          <CtaPanel locale={locale} title={U.ctaTitle} text={U.ctaText} />
        </div>
      </section>
    </Shell>
  );
}
