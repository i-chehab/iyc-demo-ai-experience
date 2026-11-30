/**
 * Workflow simulation: classify a customer inquiry and draft a ticket PREVIEW.
 * Fully deterministic keyword rules. Nothing is created, stored or sent.
 */
import { findDoc, findPassage, type Lang } from "@/content/kb";
import { rank } from "@/lib/retrieval";
import { WORD_RE, detectLang, normalize, sentences, termOf, terms } from "@/lib/text";

export type CategoryId = "delivery" | "returns" | "warranty" | "billing" | "project" | "care" | "general";
export type Priority = "high" | "medium" | "low";

interface CategoryDef {
  id: CategoryId;
  docs: string[]; // documents used for grounding
  words: Record<string, number>; // surface words (EN + AR) → weight
}

export const CATEGORY_DEFS: CategoryDef[] = [
  {
    id: "delivery",
    docs: ["kb-01"],
    words: {
      delivery: 2, reschedule: 2.5, install: 1.5, driver: 1.5, late: 1.5, delay: 1.5, window: 1, route: 1, building: 0.5,
      التوصيل: 2, جدولة: 2.5, التركيب: 1.5, السائق: 1.5, تأخر: 1.5, متأخر: 1.5, موعد: 1,
    },
  },
  {
    id: "returns",
    docs: ["kb-02"],
    words: {
      return: 2.5, refund: 2.5, exchange: 2, damaged: 2, unused: 1.5, packaging: 1, collection: 0.5,
      إرجاع: 2.5, استرداد: 2.5, استبدال: 2, تالفة: 2, مكسورة: 2, التغليف: 1,
    },
  },
  {
    id: "warranty",
    docs: ["kb-03", "kb-07"],
    words: {
      warranty: 3, repair: 2, mechanism: 1.5, covered: 1, chair: 0.5, damaged: 1.5, wobbly: 1, squeaks: 1, years: 0.5,
      الضمان: 3, إصلاح: 2, آلية: 1.5, يشمله: 1, كرسي: 0.5, تالفة: 1.5,
    },
  },
  {
    id: "billing",
    docs: ["kb-06"],
    words: {
      invoice: 3, payment: 2, pay: 1.5, tax: 2, credit: 1.5, terms: 1, overcharged: 2, correct: 1, wrong: 1, milestone: 1.5,
      الفاتورة: 3, الدفع: 2, الضريبي: 2, ائتمان: 1.5, تصحيح: 1, خطأ: 1, دفعات: 1.5,
    },
  },
  {
    id: "project",
    docs: ["kb-05", "kb-09"],
    words: {
      project: 2.5, "fit-out": 2.5, design: 2, consultation: 2, layout: 1.5, floor: 1, office: 1, team: 1, people: 1, moving: 1, survey: 1.5,
      مشروع: 2.5, تجهيز: 2.5, تصميم: 2, استشارة: 2, مكتب: 1, فريق: 1, موظف: 1, ننتقل: 1, مساحة: 1,
    },
  },
  {
    id: "care",
    docs: ["kb-07", "kb-08"],
    words: {
      care: 2.5, maintenance: 2.5, inspection: 2, plan: 1, "take-back": 2, recycling: 2, old: 0.5,
      العناية: 2.5, صيانة: 2.5, فحص: 2, خطة: 1, تدوير: 2, القديم: 0.5,
    },
  },
];

export const URGENT_WORDS = [
  "urgent", "urgently", "asap", "emergency", "today", "safety", "unsafe", "injury", "injured", "hurt", "danger", "dangerous", "blocked", "sharp",
  "عاجل", "عاجلًا", "طارئ", "اليوم", "السلامة", "خطر", "إصابة", "حادة", "فورًا",
];
const LOW_HINTS_EN = /^\s*(do|does|can|could|how|what|is|are|when|which)\b/i;
const LOW_HINTS_AR = /^\s*(هل|كيف|ما|ماذا|متى)\s/;

/** Build term → weight maps for both languages using the same pipeline as retrieval. */
function toTermWeights(words: Record<string, number>) {
  const out = new Map<string, number>();
  for (const [w, weight] of Object.entries(words)) {
    for (const lang of ["en", "ar"] as Lang[]) {
      for (const t of terms(w, lang)) out.set(t, Math.max(out.get(t) ?? 0, weight));
    }
  }
  return out;
}

const CATEGORIES = CATEGORY_DEFS.map((d) => ({ ...d, termWeights: toTermWeights(d.words) }));
/** Urgency is matched on normalised surface words (not stems), so "اليوم" ≠ any "يوم". */
const URGENT_NORMS = new Set(URGENT_WORDS.map((w) => normalize(w)));

/** Explainable combination rules. */
export const COMBOS: { all: string[]; category: CategoryId; bonus: number; ground: string }[] = [
  // "arrived damaged" is a returns case (KB-02 §3), not a delivery-scheduling one.
  { all: ["§damage", "§deliver"], category: "returns", bonus: 2, ground: "kb-02-3" },
];

/** First-response targets, quoted verbatim from KB-04 §2. */
export const SLA_PASSAGE = "kb-04-2";
export const SLA_TEXT: Record<Lang, Record<Priority, string>> = {
  en: { high: "within 2 business hours", medium: "within 1 business day", low: "within 2 business days" },
  ar: { high: "خلال ساعتي عمل", medium: "خلال يوم عمل واحد", low: "خلال يومي عمل" },
};

export interface CategoryScore {
  id: CategoryId;
  score: number;
  hits: string[];
}

export interface Entities {
  orders: string[];
  emails: number;
  phones: number;
}

export interface TicketPreview {
  ref: string;
  lang: Lang;
  category: CategoryId;
  confidence: "clear" | "tentative" | "unclear";
  priority: Priority;
  urgentHits: string[];
  scores: CategoryScore[];
  summary: string;
  entities: Entities;
  maskedText: string;
  grounding: { passageId: string; docId: string; sentence: string } | null;
  sla: { text: string; passageId: string };
  reply: string;
}

/** FNV-1a 32-bit — deterministic preview reference, not a real ticket id. */
function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, "0").slice(0, 6);
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_RE = /(?:\+?\d[\d\s-]{7,}\d)/g;
const ORDER_RE = /\b(?:CS|C&S)[-\s]?\d{4,6}\b/gi;
const ORDER_ONE = /\b(?:CS|C&S)[-\s]?\d{4,6}\b/i;

function toAsciiDigits(s: string) {
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function extractEntities(raw: string): { entities: Entities; masked: string } {
  const text = toAsciiDigits(raw);
  const orders = Array.from(new Set((text.match(ORDER_RE) || []).map((o) => o.toUpperCase().replace(/\s/, "-"))));
  let emails = 0;
  let phones = 0;
  let masked = text.replace(EMAIL_RE, () => {
    emails++;
    return "[email hidden]";
  });
  // Protect order numbers from the phone matcher.
  masked = masked.replace(PHONE_RE, (m) => {
    if (ORDER_ONE.test(m)) return m;
    if (m.replace(/\D/g, "").length < 8) return m;
    phones++;
    return "[phone hidden]";
  });
  return { entities: { orders, emails, phones }, masked };
}

const REPLY: Record<Lang, { greet: string; ack: Record<CategoryId, string>; policy: string; next: string; sign: string }> = {
  en: {
    greet: "Hello,",
    ack: {
      delivery: "Thank you for getting in touch about your delivery.",
      returns: "Thank you for letting us know about this item.",
      warranty: "Thank you for reporting this — we're sorry the piece isn't working as it should.",
      billing: "Thank you for your message about your invoice.",
      project: "Thank you for your interest in a workspace project with us.",
      care: "Thank you for asking about our care services.",
      general: "Thank you for your message.",
    },
    policy: "For reference, our documentation says:",
    next: "A member of the support team will reply",
    sign: "Kind regards,\nCalder & Sand support desk",
  },
  ar: {
    greet: "مرحبًا،",
    ack: {
      delivery: "شكرًا لتواصلك معنا بخصوص التوصيل.",
      returns: "شكرًا لإبلاغنا بشأن هذه القطعة.",
      warranty: "شكرًا لإبلاغنا، ونأسف لأن القطعة لا تعمل كما ينبغي.",
      billing: "شكرًا لرسالتك بخصوص الفاتورة.",
      project: "شكرًا لاهتمامك بتنفيذ مشروع بيئة عمل معنا.",
      care: "شكرًا لسؤالك عن خدمات العناية لدينا.",
      general: "شكرًا لرسالتك.",
    },
    policy: "للاطلاع، تنص مستنداتنا على ما يلي:",
    next: "سيرد عليك أحد أعضاء فريق الدعم",
    sign: "مع خالص التحية،\nمكتب الدعم في «كالدر وساند»",
  },
};

export function triage(input: string): TicketPreview | null {
  const raw = input.trim();
  if (!raw) return null;
  const lang = detectLang(raw);
  const { entities, masked } = extractEntities(raw);
  const words = Array.from(masked.matchAll(WORD_RE), (m) => m[0]);
  const tokens = words.map((w) => ({ w, t: termOf(w, lang), n: normalize(w) }));
  const termSet = new Set(tokens.map((x) => x.t).filter((t): t is string => !!t));

  const scores: CategoryScore[] = CATEGORIES.map((c) => {
    let score = 0;
    const hits: string[] = [];
    const seen = new Set<string>();
    for (const { w, t } of tokens) {
      if (!t || seen.has(t)) continue;
      const weight = c.termWeights.get(t);
      if (weight) {
        seen.add(t);
        score += weight;
        hits.push(w);
      }
    }
    for (const combo of COMBOS) {
      if (combo.category === c.id && combo.all.every((t) => termSet.has(t))) score += combo.bonus;
    }
    return { id: c.id, score: Math.round(score * 10) / 10, hits };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

  const top = scores[0]!;
  const second = scores[1]!;
  const category: CategoryId = top.score >= 1.5 ? top.id : "general";
  const confidence =
    category === "general" ? "unclear" : top.score >= 3 && top.score >= second.score * 1.5 ? "clear" : "tentative";

  const urgentHits = Array.from(
    new Set(tokens.filter((x) => URGENT_NORMS.has(x.n) || x.t === "§urgent").map((x) => x.w)),
  );
  const isQuestionOnly = (lang === "ar" ? LOW_HINTS_AR : LOW_HINTS_EN).test(raw) && entities.orders.length === 0;
  const priority: Priority = urgentHits.length ? "high" : isQuestionOnly ? "low" : "medium";

  // Grounding: best passage inside the category's documents.
  let grounding: TicketPreview["grounding"] = null;
  const def = CATEGORIES.find((c) => c.id === category);
  const combo = COMBOS.find((c) => c.category === category && c.all.every((t) => termSet.has(t)));
  if (def) {
    const { scored } = rank(masked, lang, (d) => def.docs.includes(d.id));
    const best = (combo && scored.find((s) => s.passageId === combo.ground)) || scored[0];
    if (best && best.score > 0) {
      const hit = findPassage(best.passageId)!;
      const matched = new Set(best.matched);
      const sents = sentences(hit.passage.text[lang]);
      const sentence =
        sents
          .map((s, i) => ({ s, i, n: terms(s, lang).filter((t) => matched.has(t)).length }))
          .sort((a, b) => b.n - a.n || a.i - b.i)[0]?.s ?? sents[0]!;
      grounding = { passageId: best.passageId, docId: best.docId, sentence };
    }
  }

  const first = sentences(masked)[0] ?? masked;
  const summary = first.length > 140 ? first.slice(0, 137).trimEnd() + "…" : first;
  const sla = { text: SLA_TEXT[lang][priority], passageId: SLA_PASSAGE };

  const R = REPLY[lang];
  const lines = [R.greet, "", R.ack[category]];
  if (grounding) lines.push("", R.policy, lang === "ar" ? `«${grounding.sentence}»` : `“${grounding.sentence}”`);
  const ordersLine = entities.orders.length ? (lang === "ar" ? ` (${entities.orders.join("، ")})` : ` (${entities.orders.join(", ")})`) : "";
  lines.push("", `${R.next} ${sla.text}${ordersLine}${lang === "ar" ? "." : "."}`, "", R.sign);

  return {
    ref: `PREVIEW-${fnv1a(masked.toLowerCase())}`,
    lang,
    category,
    confidence,
    priority,
    urgentHits,
    scores,
    summary,
    entities,
    maskedText: masked,
    grounding,
    sla,
    reply: lines.join("\n"),
  };
}

export function docTitle(docId: string, lang: Lang) {
  return findDoc(docId)?.title[lang] ?? docId;
}
