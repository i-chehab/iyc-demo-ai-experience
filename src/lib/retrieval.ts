/**
 * Deterministic local retrieval over the synthetic knowledge base.
 *
 * - BM25 ranking (k1 = 1.2, b = 0.75) with light field weighting
 *   (document title ×2, passage heading ×1.5, body ×1).
 * - A refusal gate: an answer is given only when the best passage covers
 *   enough of the question's IDF-weighted vocabulary. Otherwise: no answer.
 * - Answers are verbatim sentences from the cited passage. Nothing is generated.
 */
import { KB, PASSAGES, type KbDoc, type Lang, type Passage } from "@/content/kb";
import { detectLang, isGreeting, sentences, terms } from "@/lib/text";

export const K1 = 1.2;
export const B = 0.75;
export const W_TITLE = 2;
export const W_HEADING = 1.5;

/** Minimum IDF-weighted share of the question that the top passage must cover. */
export const COVERAGE_THRESHOLD = 0.55;
/** Minimum BM25 score of the top passage. */
export const SCORE_THRESHOLD = 1.6;
/** A second passage is cited only if it scores at least this share of the first. */
export const SECOND_RATIO = 0.85;

interface IndexedPassage {
  doc: KbDoc;
  passage: Passage;
  index: number;
  tf: Map<string, number>;
  len: number;
}

interface LangIndex {
  items: IndexedPassage[];
  df: Map<string, number>;
  avgLen: number;
  n: number;
}

function buildIndex(lang: Lang): LangIndex {
  const items: IndexedPassage[] = PASSAGES.map(({ doc, passage, index }) => {
    const tf = new Map<string, number>();
    const add = (text: string, w: number) => {
      for (const t of terms(text, lang)) tf.set(t, (tf.get(t) ?? 0) + w);
    };
    add(doc.title[lang], W_TITLE);
    add(passage.heading[lang], W_HEADING);
    add(passage.text[lang], 1);
    let len = 0;
    for (const v of tf.values()) len += v;
    return { doc, passage, index, tf, len };
  });
  const df = new Map<string, number>();
  for (const it of items) for (const t of it.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const avgLen = items.reduce((s, it) => s + it.len, 0) / items.length;
  return { items, df, avgLen, n: items.length };
}

const cache: Partial<Record<Lang, LangIndex>> = {};
export function getIndex(lang: Lang): LangIndex {
  return (cache[lang] ??= buildIndex(lang));
}

function idf(ix: LangIndex, t: string): number {
  const df = ix.df.get(t) ?? 0;
  return Math.log(1 + (ix.n - df + 0.5) / (df + 0.5));
}

export interface Scored {
  passageId: string;
  docId: string;
  score: number;
  coverage: number;
  matched: string[];
}

export function rank(query: string, lang: Lang, docFilter?: (d: KbDoc) => boolean): { qTerms: string[]; scored: Scored[] } {
  const ix = getIndex(lang);
  const qTerms = Array.from(new Set(terms(query, lang)));
  const totalIdf = qTerms.reduce((s, t) => s + idf(ix, t), 0);
  const scored: Scored[] = [];
  for (const it of ix.items) {
    if (docFilter && !docFilter(it.doc)) continue;
    let score = 0;
    let covered = 0;
    const matched: string[] = [];
    for (const t of qTerms) {
      const f = it.tf.get(t);
      if (!f) continue;
      const w = idf(ix, t);
      score += (w * (f * (K1 + 1))) / (f + K1 * (1 - B + (B * it.len) / ix.avgLen));
      covered += w;
      matched.push(t);
    }
    scored.push({
      passageId: it.passage.id,
      docId: it.doc.id,
      score,
      coverage: totalIdf > 0 ? covered / totalIdf : 0,
      matched,
    });
  }
  // Deterministic ordering: score, then coverage, then passage id.
  scored.sort((a, b) => b.score - a.score || b.coverage - a.coverage || a.passageId.localeCompare(b.passageId));
  return { qTerms, scored };
}

export interface AnswerSegment {
  text: string; // verbatim sentence from the cited passage
  cite: number; // 1-based index into sources
}

export interface AnswerSource {
  n: number;
  passageId: string;
  docId: string;
}

export type AnswerKind = "answer" | "none" | "greeting" | "empty";

export interface Answer {
  kind: AnswerKind;
  lang: Lang;
  segments: AnswerSegment[];
  related: AnswerSegment[];
  sources: AnswerSource[];
  /** Up to 5 top-ranked passages, for the retrieval trace. */
  trace: Scored[];
  qTerms: string[];
  topCoverage: number;
  topScore: number;
  /** Documents suggested on a "none" answer (titles only, never cited as evidence). */
  suggestions: string[];
}

function pickSentences(text: string, lang: Lang, matched: Set<string>, max: number): string[] {
  const sents = sentences(text);
  const scoredS = sents.map((s, i) => ({ s, i, hits: terms(s, lang).filter((t) => matched.has(t)).length }));
  const chosen = scoredS
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.i - b.i)
    .slice(0, max)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s);
  return chosen.length ? chosen : sents.slice(0, 1);
}

function passageText(id: string, lang: Lang): string {
  const hit = PASSAGES.find((p) => p.passage.id === id);
  return hit ? hit.passage.text[lang] : "";
}

export function answer(query: string, forcedLang?: Lang): Answer {
  const q = query.trim();
  const lang = forcedLang ?? detectLang(q);
  const base: Answer = {
    kind: "empty",
    lang,
    segments: [],
    related: [],
    sources: [],
    trace: [],
    qTerms: [],
    topCoverage: 0,
    topScore: 0,
    suggestions: [],
  };
  if (!q) return base;
  if (isGreeting(q)) return { ...base, kind: "greeting" };

  const { qTerms, scored } = rank(q, lang);
  const trace = scored.filter((s) => s.score > 0).slice(0, 5);
  const top = trace[0];
  if (!qTerms.length) return { ...base, kind: "empty" };

  const result: Answer = {
    ...base,
    qTerms,
    trace,
    topCoverage: top?.coverage ?? 0,
    topScore: top?.score ?? 0,
  };

  if (!top || top.coverage < COVERAGE_THRESHOLD || top.score < SCORE_THRESHOLD) {
    return { ...result, kind: "none", suggestions: KB.map((d) => d.id) };
  }

  const matched = new Set(top.matched);
  const segs = pickSentences(passageText(top.passageId, lang), lang, matched, 2).map((text) => ({ text, cite: 1 }));
  const sources: AnswerSource[] = [{ n: 1, passageId: top.passageId, docId: top.docId }];

  let related: AnswerSegment[] = [];
  const second = trace.find(
    (s) =>
      s.passageId !== top.passageId &&
      s.score >= top.score * SECOND_RATIO &&
      s.coverage >= COVERAGE_THRESHOLD,
  );
  if (second) {
    sources.push({ n: 2, passageId: second.passageId, docId: second.docId });
    related = pickSentences(passageText(second.passageId, lang), lang, new Set(second.matched), 1).map((text) => ({
      text,
      cite: 2,
    }));
  }

  return { ...result, kind: "answer", segments: segs, related, sources };
}

const memo = new Map<string, Answer>();
/** Memoised `answer` — results are deterministic, so caching by query is safe. */
export function answerCached(query: string): Answer {
  let a = memo.get(query);
  if (!a) {
    a = answer(query);
    if (memo.size > 200) memo.clear();
    memo.set(query, a);
  }
  return a;
}
