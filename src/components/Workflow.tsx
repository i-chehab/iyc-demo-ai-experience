"use client";
import { useEffect, useRef, useState } from "react";
import { COPY, SAMPLE_INQUIRIES } from "@/content/copy";
import { findPassage, passageLabel, type Lang } from "@/content/kb";
import { openInLibrary, useMediaQuery } from "@/lib/stores";
import { triage, type TicketPreview } from "@/lib/triage";

const MAX_INQUIRY = 1200;
const STEP_MS = 220;

export function Workflow({ locale }: { locale: Lang }) {
  const C = COPY[locale];
  const t = C.workflow;
  const [text, setText] = useState("");
  const [result, setResult] = useState<TicketPreview | null>(null);
  const [stage, setStage] = useState(0); // 0 idle, 1..5 completed steps
  const [reviewed, setReviewed] = useState(false);
  const [copyMsg, setCopyMsg] = useState("");
  const [error, setError] = useState("");
  const timers = useRef<number[]>([]);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const run = () => {
    clearTimers();
    setReviewed(false);
    setCopyMsg("");
    const r = triage(text);
    if (!r) {
      setError(t.idle);
      setResult(null);
      setStage(0);
      return;
    }
    setError("");
    setResult(r);
    if (reduced) {
      setStage(5);
      return;
    }
    setStage(1);
    for (let s = 2; s <= 5; s++) {
      timers.current.push(window.setTimeout(() => setStage(s), STEP_MS * (s - 1)));
    }
  };

  const clear = () => {
    clearTimers();
    setText("");
    setResult(null);
    setStage(0);
    setReviewed(false);
    setCopyMsg("");
    setError("");
  };

  const copyJson = async () => {
    if (!result) return;
    const payload = {
      status: "preview-only-not-created-not-sent",
      reference: result.ref,
      queue: COPY.en.workflow.queues[result.category],
      priority: result.priority,
      classification: result.confidence,
      firstResponseTarget: { text: result.sla.text, source: passageLabel(result.sla.passageId) },
      language: result.lang,
      summary: result.summary,
      detected: result.entities,
      grounding: result.grounding
        ? { source: passageLabel(result.grounding.passageId), quote: result.grounding.sentence }
        : null,
      draftReply: result.reply,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopyMsg(t.copied);
    } catch {
      setCopyMsg(t.copyFailed);
    }
  };

  const R = result;
  const done = stage >= 5 && !!R;
  const maxScore = R ? Math.max(...R.scores.map((s) => s.score), 1) : 1;

  return (
    <div className="workflow-grid">
      <div className="inquiry-card">
        <label htmlFor="inquiry" className="field-label">
          {t.inputLabel}
        </label>
        <textarea
          id="inquiry"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.placeholder}
          rows={6}
          maxLength={MAX_INQUIRY}
          dir="auto"
          autoComplete="off"
        />
        <p className="suggest-title" id="samples-title">
          {t.samples}
        </p>
        <ul className="sample-list" aria-labelledby="samples-title">
          {SAMPLE_INQUIRIES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="sample"
                lang={s.lang}
                dir={s.lang === "ar" ? "rtl" : "ltr"}
                aria-pressed={text === s.text}
                onClick={() => {
                  setText(s.text);
                  setError("");
                }}
              >
                <span className="sample-lang mono" aria-hidden="true">
                  {s.lang.toUpperCase()}
                </span>
                <span className="sample-text">{s.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="row-actions">
          <button type="button" className="btn-ink" onClick={run}>
            {t.run}
          </button>
          <button type="button" className="btn-quiet" onClick={clear} disabled={!text && !result}>
            {t.clear}
          </button>
        </div>
        {error && (
          <p className="form-status" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="ticket-col">
        <ol className="steps" aria-label={t.stepsLabel}>
          {t.steps.map((label, i) => {
            const n = i + 1;
            const state = stage >= n ? "done" : stage === n - 1 && stage > 0 ? "current" : "pending";
            const text = n === 5 && reviewed ? t.reviewed.split(".")[0] : label;
            return (
              <li key={label} className="step" data-state={state} aria-current={state === "current" ? "step" : undefined}>
                <span className="step-n mono" aria-hidden="true">
                  {String(n).padStart(2, "0")}
                </span>
                <span className="step-label">{text}</span>
              </li>
            );
          })}
        </ol>

        <div aria-live="polite" className="ticket-live">
          {!R ? (
            <p className="ticket-idle">{t.idle}</p>
          ) : (
            <article className="ticket" data-ready={done} aria-labelledby="ticket-title" aria-busy={!done}>
              <header className="ticket-head">
                <h3 id="ticket-title" className="ticket-title">
                  {t.previewTitle}
                </h3>
                <span className="stamp">{t.stamp}</span>
              </header>

              <dl className="fields">
                <div>
                  <dt>{t.fields.ref}</dt>
                  <dd className="mono">{R.ref}</dd>
                </div>
                <div>
                  <dt>{t.fields.queue}</dt>
                  <dd data-testid="ticket-queue">{t.queues[R.category]}</dd>
                </div>
                <div>
                  <dt>{t.fields.priority}</dt>
                  <dd>
                    <span className="pill" data-priority={R.priority} data-testid="ticket-priority">
                      {t.priority[R.priority]}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>{t.fields.confidence}</dt>
                  <dd>{t.confidence[R.confidence]}</dd>
                </div>
                <div className="span-2">
                  <dt>{t.fields.sla}</dt>
                  <dd>
                    <span lang={R.lang} dir={R.lang === "ar" ? "rtl" : "ltr"}>
                      {R.sla.text}
                    </span>{" "}
                    <SourceLink passageId={R.sla.passageId} lang={R.lang} />
                  </dd>
                </div>
                <div>
                  <dt>{t.fields.lang}</dt>
                  <dd>{C.assistant.langLabel[R.lang]}</dd>
                </div>
                <div>
                  <dt>{t.fields.detected}</dt>
                  <dd>
                    {t.orders}: {R.entities.orders.length ? <span className="mono">{R.entities.orders.join(", ")}</span> : t.none}
                    {R.entities.emails + R.entities.phones > 0 && (
                      <>
                        <br />
                        {t.masked}: {R.entities.emails + R.entities.phones}
                      </>
                    )}
                  </dd>
                </div>
                <div className="span-2">
                  <dt>{t.fields.summary}</dt>
                  <dd dir="auto">{R.summary}</dd>
                </div>
              </dl>

              <div className="signals">
                <h4 className="mini-title">{t.signals}</h4>
                <ul className="bars">
                  {R.scores
                    .filter((s) => s.score > 0)
                    .map((s) => (
                      <li key={s.id} className="bar-row" data-cited={s.id === R.category}>
                        <span className="bar-label">
                          <span className="bar-name">{t.queues[s.id]}</span>{" "}
                          <span className="hits" dir="auto">
                            {s.hits.join(" · ")}
                          </span>
                        </span>
                        <span className="bar-track" aria-hidden="true">
                          <span className="bar-fill" style={{ width: `${(s.score / maxScore) * 100}%` }} />
                        </span>
                        <span className="bar-score mono">{s.score.toFixed(1)}</span>
                      </li>
                    ))}
                </ul>
                <p className="urgent-line">
                  <span className="muted">{t.urgent}:</span>{" "}
                  {R.urgentHits.length ? (
                    R.urgentHits.map((w) => (
                      <span className="term term-warn" key={w} dir="auto">
                        {w}
                      </span>
                    ))
                  ) : (
                    t.none
                  )}
                </p>
              </div>

              {stage >= 3 && (
                <div className="grounding">
                  <h4 className="mini-title">{t.grounding}</h4>
                  {R.grounding ? (
                    <blockquote lang={R.lang} dir={R.lang === "ar" ? "rtl" : "ltr"} data-passage={R.grounding.passageId}>
                      {R.grounding.sentence} <SourceLink passageId={R.grounding.passageId} lang={R.lang} />
                    </blockquote>
                  ) : (
                    <p className="muted">{t.noGrounding}</p>
                  )}
                </div>
              )}

              {stage >= 4 && (
                <div className="reply">
                  <h4 className="mini-title">{t.reply}</h4>
                  <pre lang={R.lang} dir={R.lang === "ar" ? "rtl" : "ltr"} data-testid="ticket-reply">
                    {R.reply}
                  </pre>
                </div>
              )}

              {done && (
                <div className="ticket-actions">
                  <button type="button" className="btn-ink" onClick={copyJson}>
                    {t.copy}
                  </button>
                  <button type="button" className="btn-quiet" aria-pressed={reviewed} onClick={() => {
                      setCopyMsg("");
                      setReviewed((v) => !v);
                    }}>
                    {t.review}
                  </button>
                  <p className="copy-msg" role="status">
                    {copyMsg || (reviewed ? t.reviewed : "")}
                  </p>
                </div>
              )}
              <p className="ticket-note">{t.nothingSent}</p>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

function SourceLink({ passageId, lang }: { passageId: string; lang: Lang }) {
  const hit = findPassage(passageId);
  if (!hit) return null;
  return (
    <a
      className="cite-link mono"
      href={`#${passageId}`}
      onClick={(e) => {
        e.preventDefault();
        openInLibrary(passageId, lang);
      }}
    >
      [{passageLabel(passageId)}]
    </a>
  );
}
