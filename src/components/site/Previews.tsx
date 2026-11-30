/**
 * Static, build-time previews for the informational pages.
 *
 * These are server components: they call the same deterministic engine the
 * demo uses (retrieval.ts, triage.ts) while the page is pre-rendered, and emit
 * plain HTML. No engine code is shipped to the browser on these pages, and every
 * quoted sentence is exactly what the demo would answer.
 */
import { COPY } from "@/content/copy";
import { CHROME } from "@/content/site/chrome";
import { findDoc, findPassage, passageLabel, type Lang } from "@/content/kb";
import { COVERAGE_THRESHOLD, answer } from "@/lib/retrieval";
import { triage } from "@/lib/triage";
import { demoAsk, href, fwd } from "@/lib/routes";

const dirOf = (l: Lang) => (l === "ar" ? "rtl" : "ltr");
const pct = (n: number) => `${Math.round(n * 100)}%`;

/** A question and the demo's actual reply (answer or refusal), rendered at build time. */
export function AnswerPreview({
  locale,
  q,
  showSource = true,
  compact = false,
  headingLevel = 3,
}: {
  locale: Lang;
  q: string;
  showSource?: boolean;
  compact?: boolean;
  headingLevel?: 2 | 3 | 4;
}) {
  const a = answer(q);
  const t = COPY[locale].assistant;
  const A = COPY[a.lang].assistant;
  const S = CHROME[locale];
  const H = `h${headingLevel}` as "h2" | "h3" | "h4";
  const src = a.sources[0] ? findPassage(a.sources[0].passageId) : undefined;
  return (
    <figure className={`preview-console${compact ? " is-compact" : ""}`} data-kind={a.kind} data-passage={a.sources[0]?.passageId ?? ""}>
      <div className="pc-bar">
        <H className="pc-title">
          <span className="live-dot" aria-hidden="true" />
          {t.conversation}
        </H>
        <span className="pc-sim">{S.simulated}</span>
      </div>
      <div className="pc-body">
        <div className="msg msg-user">
          <span className="who">{t.you}</span>
          <p dir="auto" className="msg-text" lang={a.lang}>
            {q}
          </p>
        </div>
        <div className="msg msg-bot" data-kind={a.kind}>
          <span className="who">
            {t.bot}
            {a.kind === "answer" ? <span className="who-sub"> · {t.fromKb}</span> : null}
          </span>
          <div lang={a.lang} dir={dirOf(a.lang)} className="msg-body">
            {a.kind === "answer" ? (
              <p className="msg-text answer-text">
                {a.segments.map((s, i) => (
                  <span key={i}>
                    <span className="seg pc-seg" data-cite={a.sources[s.cite - 1]?.passageId}>
                      {s.text}
                    </span>{" "}
                  </span>
                ))}
                <span className="pc-cite mono" dir="ltr">
                  {passageLabel(a.sources[0]!.passageId)}
                </span>
              </p>
            ) : (
              <>
                <p className="msg-text">{A.none}</p>
                <ul className="pc-topics">
                  {a.suggestions.slice(0, 6).map((id) => (
                    <li key={id}>{findDoc(id)!.title[a.lang]}</li>
                  ))}
                  {a.suggestions.length > 6 ? <li aria-hidden="true">…</li> : null}
                </ul>
                <p className="pc-meter mono" dir="ltr">
                  coverage {pct(a.topCoverage)} &lt; {pct(COVERAGE_THRESHOLD)}
                </p>
              </>
            )}
          </div>
        </div>
        {showSource && src && a.kind === "answer" && (
          <div className="pc-source" lang={a.lang} dir={dirOf(a.lang)}>
            <p className="pc-source-label mono">
              <bdi>{passageLabel(src.passage.id)}</bdi> · {src.doc.title[a.lang]} — {src.passage.heading[a.lang]}
            </p>
            <blockquote className="pc-source-text">{src.passage.text[a.lang]}</blockquote>
          </div>
        )}
      </div>
      <figcaption className="pc-caption">
        <span>{S.builtAt}.</span>{" "}
        <a href={demoAsk(locale, q)} className="pc-try">
          {locale === "ar" ? "جرّبه في العرض التفاعلي" : "Ask it in the live demo"} <span aria-hidden="true">{fwd(locale)}</span>
        </a>
      </figcaption>
    </figure>
  );
}

/** Workflow outcome of one inquiry (classification, priority, grounding), rendered at build time. */
export function TicketPreviewStatic({ locale, text, headingLevel = 3 }: { locale: Lang; text: string; headingLevel?: 2 | 3 | 4 }) {
  const tk = triage(text);
  if (!tk) return null;
  const W = COPY[locale].workflow;
  const S = CHROME[locale];
  const H = `h${headingLevel}` as "h2" | "h3" | "h4";
  const g = tk.grounding ? findPassage(tk.grounding.passageId) : undefined;
  return (
    <figure className="preview-ticket" data-queue={tk.category} data-priority={tk.priority}>
      <div className="pt-head">
        <H className="pt-title">{W.previewTitle}</H>
        <span className="stamp">{W.stamp}</span>
      </div>
      <p className="pt-inquiry" lang={tk.lang} dir={dirOf(tk.lang)}>
        {tk.maskedText}
      </p>
      <dl className="pt-fields">
        <div>
          <dt>{W.fields.queue}</dt>
          <dd data-testid="static-queue">{W.queues[tk.category]}</dd>
        </div>
        <div>
          <dt>{W.fields.priority}</dt>
          <dd>
            <span className="pill" data-priority={tk.priority}>{W.priority[tk.priority]}</span>
          </dd>
        </div>
        <div>
          <dt>{W.fields.confidence}</dt>
          <dd>{W.confidence[tk.confidence]}</dd>
        </div>
        <div>
          <dt>{W.fields.sla}</dt>
          <dd>
            <span lang={tk.lang}>{tk.sla.text}</span> <bdi className="mono pt-ref">{passageLabel(tk.sla.passageId)}</bdi>
          </dd>
        </div>
        {(tk.entities.emails > 0 || tk.entities.phones > 0) && (
          <div>
            <dt>{W.masked}</dt>
            <dd className="mono" dir="ltr">
              {tk.entities.emails} email · {tk.entities.phones} phone
            </dd>
          </div>
        )}
      </dl>
      {g && tk.grounding && (
        <div className="pt-ground" lang={tk.lang} dir={dirOf(tk.lang)}>
          <p className="pc-source-label mono">
            {COPY[tk.lang].workflow.grounding}: <bdi>{passageLabel(g.passage.id)}</bdi> · {findDoc(g.doc.id)!.title[tk.lang]}
          </p>
          <blockquote className="pc-source-text">{tk.grounding.sentence}</blockquote>
        </div>
      )}
      <figcaption className="pc-caption">
        <span>{S.builtAt}.</span>{" "}
        <a href={href(locale, "demo", "#workflow")} className="pc-try">
          {locale === "ar" ? "جرّب سير العمل في العرض" : "Run the workflow in the demo"} <span aria-hidden="true">{fwd(locale)}</span>
        </a>
      </figcaption>
    </figure>
  );
}

/** A list of questions with the demo's build-time outcome for each: the quoted answer and its reference, or a refusal. */
export function QuestionLog({ locale, qs, answeredLabel, declinedLabel }: { locale: Lang; qs: string[]; answeredLabel: string; declinedLabel: string }) {
  return (
    <ol className="qlog">
      {qs.map((q) => {
        const a = answer(q);
        const ok = a.kind === "answer";
        return (
          <li key={q} className="qlog-item" data-kind={a.kind} data-passage={a.sources[0]?.passageId ?? ""}>
            <a className="qlog-q" href={demoAsk(locale, q)} dir="auto">
              {q}
            </a>
            <p className="qlog-outcome">
              <span className={`tag ${ok ? "tag-real" : "tag-none"}`}>
                {ok ? answeredLabel : declinedLabel}
                {ok ? (
                  <>
                    {" "}
                    <bdi className="mono">{passageLabel(a.sources[0]!.passageId)}</bdi>
                  </>
                ) : null}
              </span>
            </p>
            {ok ? (
              <blockquote className="qlog-quote" lang={a.lang} dir={dirOf(a.lang)}>
                {a.segments.map((s) => s.text).join(" ")}
              </blockquote>
            ) : (
              <p className="qlog-quote is-none" lang={a.lang} dir={dirOf(a.lang)}>
                {COPY[a.lang].assistant.none.split(/[.،]/)[0]}.
                <span className="mono qlog-cov" dir="ltr"> coverage {pct(a.topCoverage)} &lt; {pct(COVERAGE_THRESHOLD)}</span>
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
