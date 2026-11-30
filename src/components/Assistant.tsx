"use client";
import { Fragment, useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { COPY, UNANSWERABLE } from "@/content/copy";
import { KB, findDoc, findPassage, passageLabel, type Lang } from "@/content/kb";
import { COVERAGE_THRESHOLD, answerCached, type Answer } from "@/lib/retrieval";
import { useSpeech } from "@/lib/speech";
import {
  MAX_QUESTION,
  ask,
  chatStore,
  hydrateStores,
  openInLibrary,
  prefsStore,
  resetChat,
  useMediaQuery,
  useStore,
} from "@/lib/stores";
import { WORD_RE, termOf, tokensWithOffsets } from "@/lib/text";

const dirOf = (l: Lang) => (l === "ar" ? "rtl" : "ltr");

/** Renders text with matched terms wrapped in <mark>. Text nodes only — never HTML. */
export function Highlight({ text, lang, terms }: { text: string; lang: Lang; terms: Set<string> }) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  tokensWithOffsets(text, lang).forEach((tok, i) => {
    if (!tok.term || !terms.has(tok.term)) return;
    if (tok.start > cursor) parts.push(text.slice(cursor, tok.start));
    parts.push(<mark key={i}>{text.slice(tok.start, tok.end)}</mark>);
    cursor = tok.end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

/** Surface words from the query that matched the given index terms. */
function matchedWords(q: string, lang: Lang, matched: string[]): string[] {
  const set = new Set(matched);
  const out: string[] = [];
  for (const m of q.matchAll(WORD_RE)) {
    const t = termOf(m[0], lang);
    if (t && set.has(t) && !out.includes(m[0])) out.push(m[0]);
  }
  return out;
}

export function Assistant({ locale }: { locale: Lang }) {
  const C = COPY[locale];
  const t = C.assistant;
  const chat = useStore(chatStore);
  const prefs = useStore(prefsStore);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { supported: speechSupported, speakingId, speak, stop } = useSpeech();
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<{ id: string; msg: string } | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const optionsId = useId();

  useEffect(() => hydrateStores(), []);

  // Deep link: /en/?q=… asks once, then the parameter is removed from the URL.
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const q = url.searchParams.get("q");
      if (q) {
        ask(q);
        url.searchParams.delete("q");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch {
      /* ignore malformed URLs */
    }
  }, []);

  const items = useMemo(() => chat.entries.map((e) => ({ ...e, a: answerCached(e.q) })), [chat.entries]);
  const selected = items.find((i) => i.id === chat.selected) ?? items.at(-1) ?? null;

  // Keep the newest message in view inside the log (not the page).
  const count = items.length;
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const q = draft.trim();
    if (!q) {
      setStatus(t.emptyQuery);
      inputRef.current?.focus();
      return;
    }
    ask(q);
    setDraft("");
    setStatus("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const onReset = () => {
    stop();
    resetChat();
    setSpeechNotice(null);
    setStatus(t.cleared);
    inputRef.current?.focus();
  };

  const focusSource = (entryId: number, n: number) => {
    chatStore.set((s) => ({ ...s, selected: entryId }));
    requestAnimationFrame(() => {
      const el = document.getElementById(`src-${entryId}-${n}`);
      if (!el) return;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
      el.focus({ preventScroll: true });
    });
  };

  const onListen = (id: string, a: Answer) => {
    if (speakingId === id) {
      stop();
      return;
    }
    const text = [...a.segments, ...a.related].map((s) => s.text).join(" ");
    const res = speak(id, text, a.lang);
    setSpeechNotice(res === "no-voice" ? { id, msg: t.noVoice } : null);
  };

  const suggestions = KB.map((d) => d.question[locale]);

  return (
    <div className="assistant-grid">
      <div className="console">
        <div className="console-bar">
          <h3 className="console-title">
            <span className="live-dot" aria-hidden="true" />
            {t.conversation}
          </h3>
          <span className="console-sim mono">{t.simShort}</span>
          <div className="console-actions">
            <button
              type="button"
              className="btn-ghost"
              aria-expanded={optionsOpen}
              aria-controls={optionsId}
              onClick={() => setOptionsOpen((v) => !v)}
            >
              {t.options}
            </button>
            <button type="button" className="btn-ghost" onClick={onReset} aria-label={t.resetLong} disabled={!items.length}>
              {t.reset}
            </button>
          </div>
        </div>

        <div id={optionsId} className="console-options" hidden={!optionsOpen}>
          <fieldset>
            <legend className="sr-only">{t.options}</legend>
            <label className="check">
              <input
                type="checkbox"
                checked={prefs.showTrace}
                onChange={(e) => prefsStore.set((p) => ({ ...p, showTrace: e.target.checked }))}
              />
              <span>{t.optTrace}</span>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={prefs.speech}
                onChange={(e) => {
                  if (!e.target.checked) stop();
                  prefsStore.set((p) => ({ ...p, speech: e.target.checked }));
                }}
              />
              <span>{t.optSpeech}</span>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={prefs.motionPaused}
                onChange={(e) => prefsStore.set((p) => ({ ...p, motionPaused: e.target.checked }))}
              />
              <span>{t.optMotion}</span>
            </label>
            <p className="options-note">
              {t.optNote}
              {prefs.speech && !speechSupported ? ` ${t.speechUnsupported}` : ""}
            </p>
          </fieldset>
        </div>

        <div
          ref={logRef}
          className="log"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label={t.conversation}
          tabIndex={0}
        >
          {items.length === 0 ? (
            <p className="log-empty">{t.empty}</p>
          ) : (
            items.map(({ id, q, a }) => {
              const A = COPY[a.lang].assistant;
              const isSel = selected?.id === id;
              const speakId = `m${id}`;
              return (
                <Fragment key={id}>
                  <div className="msg msg-user">
                    <span className="who">{t.you}</span>
                    <p dir="auto" className="msg-text">
                      {q}
                    </p>
                  </div>
                  <article className="msg msg-bot" data-kind={a.kind} data-selected={isSel} aria-label={t.bot}>
                    <span className="who">
                      {t.bot}
                      {a.kind === "answer" ? <span className="who-sub"> · {t.fromKb}</span> : null}
                    </span>
                    <div lang={a.lang} dir={dirOf(a.lang)} className="msg-body">
                      {a.kind === "answer" ? (
                        <>
                          <p className="msg-text answer-text">
                            {a.segments.map((s, i) => (
                              <Fragment key={i}>
                                <span className="seg" data-cite={a.sources[s.cite - 1]?.passageId}>
                                  {s.text}
                                </span>
                                {a.segments[i + 1]?.cite !== s.cite && (
                                  <CiteButton
                                    n={s.cite}
                                    label={`${A.citeLabel(s.cite)}: ${passageLabel(a.sources[s.cite - 1]!.passageId)}`}
                                    onClick={() => focusSource(id, s.cite)}
                                  />
                                )}{" "}
                              </Fragment>
                            ))}
                          </p>
                          {a.related.length > 0 && (
                            <p className="msg-text related">
                              <span className="related-label">{A.related}: </span>
                              {a.related.map((s, i) => (
                                <Fragment key={i}>
                                  <span className="seg" data-cite={a.sources[s.cite - 1]?.passageId}>
                                    {s.text}
                                  </span>
                                  <CiteButton
                                    n={s.cite}
                                    label={`${A.citeLabel(s.cite)}: ${passageLabel(a.sources[s.cite - 1]!.passageId)}`}
                                    onClick={() => focusSource(id, s.cite)}
                                  />
                                </Fragment>
                              ))}
                            </p>
                          )}
                        </>
                      ) : a.kind === "none" ? (
                        <>
                          <p className="msg-text">{A.none}</p>
                          <ul className="topic-list">
                            {a.suggestions.map((docId) => {
                              const d = findDoc(docId)!;
                              return (
                                <li key={docId}>
                                  <button type="button" className="chip chip-dark" onClick={() => ask(d.question[a.lang])}>
                                    {d.title[a.lang]}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </>
                      ) : (
                        <p className="msg-text">{a.kind === "greeting" ? A.greeting : A.emptyQuery}</p>
                      )}
                    </div>
                    {a.kind === "answer" && a.lang !== locale && <p className="lang-note">{t.answerLangNote}</p>}
                    {(a.kind === "answer" || a.kind === "none") && (
                      <div className="msg-actions">
                        {!isSel && (
                          <button
                            type="button"
                            className="btn-ghost btn-xs"
                            onClick={() => chatStore.set((s) => ({ ...s, selected: id }))}
                          >
                            {t.viewSources}
                          </button>
                        )}
                        {a.kind === "answer" && prefs.speech && speechSupported && (
                          <button
                            type="button"
                            className="btn-ghost btn-xs"
                            aria-pressed={speakingId === speakId}
                            onClick={() => onListen(speakId, a)}
                          >
                            <span aria-hidden="true">{speakingId === speakId ? "■ " : "▶ "}</span>
                            {speakingId === speakId ? t.stop : t.listen}
                          </button>
                        )}
                        {speechNotice?.id === speakId && (
                          <span className="speech-notice" role="status">
                            {speechNotice.msg}
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                </Fragment>
              );
            })
          )}
        </div>

        <div className="suggest">
          <p className="suggest-title" id="suggest-title">
            {t.suggested}
          </p>
          <ul className="chip-row" aria-labelledby="suggest-title">
            {suggestions.slice(0, 6).map((q) => (
              <li key={q}>
                <button type="button" className="chip chip-dark" onClick={() => ask(q)}>
                  {q}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="chip chip-dark chip-warn" onClick={() => ask(UNANSWERABLE[locale])}>
                <span className="chip-kicker">{t.unanswerable}:</span> {UNANSWERABLE[locale]}
              </button>
            </li>
          </ul>
        </div>

        <form className="ask-form" onSubmit={submit}>
          <label htmlFor="question" className="sr-only">
            {t.inputLabel}
          </label>
          <textarea
            id="question"
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t.placeholder}
            rows={2}
            maxLength={MAX_QUESTION}
            dir="auto"
            autoComplete="off"
            spellCheck
            aria-describedby="question-hint"
          />
          <button type="submit" className="btn-amber">
            {t.ask}
          </button>
          <p id="question-hint" className="ask-hint">
            {t.hint}
          </p>
        </form>
        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>
        {status && status !== t.cleared ? <p className="form-status">{status}</p> : null}
      </div>

      <aside className="evidence" aria-labelledby="sources-title">
        <h3 id="sources-title" className="evidence-title">
          {t.sources}
        </h3>
        {!selected || selected.a.kind !== "answer" ? (
          <p className="evidence-empty">{t.sourcesEmpty}</p>
        ) : (
          <ol className="source-list">
            {selected.a.sources.map((s) => (
              <SourceCard key={s.n} entryId={selected.id} n={s.n} passageId={s.passageId} a={selected.a} locale={locale} />
            ))}
          </ol>
        )}
        {prefs.showTrace && selected && (selected.a.kind === "answer" || selected.a.kind === "none") && (
          <Trace q={selected.q} a={selected.a} locale={locale} />
        )}
      </aside>
    </div>
  );
}

function CiteButton({ n, label, onClick }: { n: number; label: string; onClick: () => void }) {
  return (
    <button type="button" className="cite" aria-label={label} title={label} onClick={onClick}>
      {n}
    </button>
  );
}

function SourceCard({ entryId, n, passageId, a, locale }: { entryId: number; n: number; passageId: string; a: Answer; locale: Lang }) {
  const t = COPY[locale].assistant;
  const hit = findPassage(passageId)!;
  const matched = new Set(a.trace.find((x) => x.passageId === passageId)?.matched ?? []);
  return (
    <li>
      <article className="source" id={`src-${entryId}-${n}`} tabIndex={-1} data-passage={passageId}>
        <div className="source-top">
          <span className="source-n" aria-hidden="true">
            {n}
          </span>
          <span className="mono">
            {hit.doc.code} §{hit.index}
          </span>
          <span className="source-lang">{t.langLabel[a.lang]}</span>
        </div>
        <h4 className="source-title" lang={a.lang} dir={dirOf(a.lang)}>
          {hit.doc.title[a.lang]} — {hit.passage.heading[a.lang]}
        </h4>
        <blockquote className="source-quote" lang={a.lang} dir={dirOf(a.lang)}>
          <Highlight text={hit.passage.text[a.lang]} lang={a.lang} terms={matched} />
        </blockquote>
        <a
          className="link-arrow"
          href={`#${passageId}`}
          onClick={(e) => {
            e.preventDefault();
            openInLibrary(passageId, a.lang);
          }}
        >
          {t.openLibrary}
          <span className="sr-only">
            {" "}
            — {hit.doc.code} §{hit.index}
          </span>
        </a>
      </article>
    </li>
  );
}

function Trace({ q, a, locale }: { q: string; a: Answer; locale: Lang }) {
  const t = COPY[locale].assistant;
  const max = Math.max(...a.trace.map((s) => s.score), 1);
  const cited = new Set(a.sources.map((s) => s.passageId));
  const top = a.trace[0];
  const words = top ? matchedWords(q, a.lang, top.matched) : [];
  const pct = Math.round(a.topCoverage * 100);
  const need = Math.round(COVERAGE_THRESHOLD * 100);
  return (
    <section className="trace" aria-labelledby="trace-title">
      <h3 id="trace-title" className="evidence-title">
        {t.trace}
      </h3>
      <p className="trace-lede">{t.traceLede}</p>
      <div className="meter" data-pass={a.kind === "answer"}>
        <div className="meter-head">
          <span>{t.coverage}</span>
          <span className="mono">
            {pct}% <span className="muted meter-need">/ {t.threshold} {need}%</span>
          </span>
        </div>
        <div
          className="meter-track"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={`${t.coverage}: ${pct}% (${t.threshold} ${need}%)`}
        >
          <span className="meter-fill" style={{ width: `${Math.min(100, pct)}%` }} />
          <span className="meter-mark" style={{ insetInlineStart: `${need}%` }} />
        </div>
      </div>
      <p className="trace-meta">
        <span className="muted">{t.queryLang}:</span> {t.langLabel[a.lang]}
        {words.length > 0 && (
          <>
            {" · "}
            <span className="muted">{t.matched}:</span>{" "}
            {words.map((w) => (
              <span key={w} className="term" dir="auto">
                {w}
              </span>
            ))}
          </>
        )}
      </p>
      {a.trace.length === 0 ? (
        <p className="trace-empty">{t.noMatches}</p>
      ) : (
        <ol className="bars">
          {a.trace.map((s) => {
            const hit = findPassage(s.passageId)!;
            return (
              <li key={s.passageId} className="bar-row" data-cited={cited.has(s.passageId)}>
                <span className="bar-label">
                  <span className="mono">
                    {hit.doc.code} §{hit.index}
                  </span>{" "}
                  <span className="bar-name">{hit.passage.heading[locale]}</span>
                </span>
                <span className="bar-track" aria-hidden="true">
                  <span className="bar-fill" style={{ width: `${(s.score / max) * 100}%` }} />
                </span>
                <span className="bar-score mono">
                  <span className="sr-only">{t.score} </span>
                  {s.score.toFixed(1)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
