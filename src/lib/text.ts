/**
 * Deterministic text processing for English and Arabic.
 * No models, no network: normalisation, light stemming, stop-words and a small
 * hand-written synonym list ("concepts") shared by the index and the query.
 */
import type { Lang } from "@/content/kb";

const AR_DIACRITICS = /[ً-ٰٟۖ-ۭ]/g;
const TATWEEL = /ـ/g;
const AR_LETTER = /[؀-ۿ]/;
const AR_LETTERS_G = /[ء-ي]/g;
const LATIN_LETTERS_G = /[A-Za-z]/g;

/** Unicode-aware word matcher; keeps combining marks attached to Arabic words. */
export const WORD_RE = /[\p{L}\p{N}\p{M}]+(?:['’][\p{L}]+)?/gu;

export function detectLang(text: string): Lang {
  const ar = (text.match(AR_LETTERS_G) || []).length;
  const la = (text.match(LATIN_LETTERS_G) || []).length;
  return ar > 0 && ar >= la * 0.5 ? "ar" : "en";
}

export function normalize(word: string): string {
  let w = word.normalize("NFKC").toLowerCase();
  // Arabic-Indic and Extended Arabic-Indic digits → ASCII
  w = w.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  w = w.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  if (AR_LETTER.test(w)) {
    w = w
      .replace(AR_DIACRITICS, "")
      .replace(TATWEEL, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي");
  }
  w = w.replace(/['’]s$/, "").replace(/['’]/g, "");
  return w;
}

const AR_PREFIXES = ["وبال", "وال", "بال", "كال", "فال", "لل", "ال"];
const AR_SUFFIXES = ["هما", "كم", "نا", "ها", "ان", "ات", "ون", "ين", "يه", "ه", "ي"];

/** Light Arabic stemmer (in the spirit of "light10"): strips common affixes only. */
export function stemAr(w: string): string {
  let s = w;
  if (s.length >= 4 && s.startsWith("و")) s = s.slice(1);
  for (const p of AR_PREFIXES) {
    if (s.startsWith(p) && s.length - p.length >= 2) {
      s = s.slice(p.length);
      break;
    }
  }
  for (const suf of AR_SUFFIXES) {
    if (s.endsWith(suf) && s.length - suf.length >= 2) {
      s = s.slice(0, -suf.length);
      break;
    }
  }
  return s;
}

/** Very small English suffix stripper. Consistency matters more than linguistics. */
export function stemEn(w: string): string {
  let s = w;
  if (s.length > 4 && s.endsWith("ies")) s = s.slice(0, -3) + "y";
  else if (s.length > 4 && s.endsWith("sses")) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith("s") && !s.endsWith("ss") && !s.endsWith("us")) s = s.slice(0, -1);
  if (s.length > 5 && s.endsWith("ing")) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith("ed")) s = s.slice(0, -2);
  if (s.length > 4 && /([b-df-hj-np-tv-z])\1$/.test(s) && !/(ll|ss|zz)$/.test(s)) s = s.slice(0, -1);
  return s;
}

export function stem(w: string): string {
  return AR_LETTER.test(w) ? stemAr(w) : stemEn(w);
}

/**
 * Stop-words: function words and vague question words. Listed in normalised form.
 * Removing them keeps "how long / ما مدى" from counting as unknown vocabulary.
 */
const STOP_EN = new Set(
  `a an the and or but if of to in on at by for from with about into over after before up out as is are was were be been being am
  do does did done doing have has had having can could would should will shall may might must
  i me my mine we us our ours you your yours he him his she her it its they them their this that these those there here
  what which who whom whose when where why how whether
  not no yes so than then too very just also only any some all each every much many more most such own same other
  please tell know need want like get got let lets give make makes thing things something anything
  long fast quick quickly soon exactly really actually usually typical typically normally generally
  use used uses using policy policies rule rules calder sand company
  hi hello hey thanks thank`.split(/\s+/),
);

const STOP_AR = new Set(
  `ما ماذا كيف متى هل اين كم من في على عن الي الى لى لي لنا لك لكم بي بك به بها فيه فيها منه منها عنه عنها
  هو هي هم هن انا نحن انت انتم هذا هذه ذلك تلك هناك هنا التي الذي الذين اللذين
  و او ثم قد لقد لا لم لن ان انه انها كان كانت يكون تكون يكن مع عند عندكم لدي لديكم لديك
  يمكن يمكنني يمكنكم يمكنك نستطيع استطيع اريد نريد نحتاج احتاج ارجو رجاء ممكن
  كل بعض اي اى غير مثل حتى اذا لو بين ايضا فقط جدا نحو
  سرعه بسرعه مدي عاده عادتا مرحبا اهلا شكرا السلام عليكم
  سياسه سياسات قواعد كالدر ساند وساند شركه شركتكم استخدام تستخدمون`.split(/\s+/).map((w) => normalize(w)),
);

export function isStop(norm: string, lang: Lang): boolean {
  return lang === "ar" ? STOP_AR.has(norm) : STOP_EN.has(norm);
}

/**
 * Concepts: a hand-written synonym list. Each surface form maps to a shared
 * concept token (prefixed "§"). Applied identically to passages and queries.
 */
export const CONCEPTS: Record<string, string[]> = {
  deliver: ["deliver", "delivery", "delivered", "deliveries", "ship", "shipping", "shipped", "shipment", "arrive", "arrives", "arrived", "arrival", "توصيل", "التوصيل", "يوصل", "شحن", "الشحن", "تسلم", "يصل", "تصل", "وصل", "وصلت", "وصول"],
  return: ["return", "returns", "returned", "returning", "إرجاع", "الإرجاع", "ارجاع", "ارجع", "إرجاعها", "إرجاعهما", "استرجاع", "نرجع"],
  refund: ["refund", "refunds", "refunded", "reimburse", "استرداد", "استرجاع المبلغ", "المبلغ"],
  exchange: ["exchange", "exchanges", "swap", "replace", "replacement", "استبدال", "الاستبدال", "تبديل", "استبدالها"],
  warranty: ["warranty", "warranties", "guarantee", "guaranteed", "ضمان", "الضمان", "كفاله", "الكفاله", "ضمانها"],
  chair: ["chair", "chairs", "seat", "seats", "seating", "كرسي", "كراسي", "الكراسي", "كرسيين", "مقعد", "مقاعد", "المقاعد"],
  upholster: ["upholstery", "upholstered", "sofa", "sofas", "couch", "fabric", "أريكة", "اريكه", "الأريكة", "كنبه", "كنب", "تنجيد", "التنجيد", "منجد", "المنجده", "منجده", "مفروشات", "المفروشات", "قماش"],
  table: ["table", "tables", "desk", "desks", "طاوله", "طاولات", "الطاولات", "المكاتب"],
  damage: ["damage", "damaged", "broken", "broke", "break", "defect", "defective", "faulty", "scratched", "cracked", "تالف", "تالفه", "مكسور", "مكسوره", "معيب", "عيب", "تلف", "خلل", "كسر"],
  urgent: ["urgent", "urgently", "emergency", "asap", "critical", "عاجل", "عاجله", "العاجله", "طارئ", "طارئه", "فوري", "فورا"],
  respond: ["respond", "response", "responses", "reply", "replies", "رد", "الرد", "يرد", "ردود", "استجابه", "الاستجابه"],
  hours: ["hours", "open", "opening", "staffed", "ساعات", "دوام", "الدوام"],
  invoice: ["invoice", "invoices", "invoiced", "invoicing", "bill", "bills", "billed", "billing", "فاتوره", "الفاتوره", "فواتير", "الفواتير", "تفوتر", "فوتره"],
  pay: ["pay", "paid", "paying", "payment", "payments", "milestone", "milestones", "instalment", "installment", "دفع", "الدفع", "ادفع", "دفعات", "سداد", "السداد"],
  project: ["project", "projects", "fit-out", "fitout", "مشروع", "مشاريع", "المشاريع", "المشروع", "تجهيز", "التجهيز"],
  phase: ["phase", "phases", "stage", "stages", "step", "steps", "مرحله", "مراحل", "المراحل"],
  cost: ["free", "cost", "costs", "price", "prices", "charge", "charged", "fee", "fees", "include", "includes", "included", "مجاني", "مجانا", "مجانيه", "تكلفه", "سعر", "رسوم", "مشمول", "مشموله", "يشمل", "تشمل"],
  duration: ["take", "takes", "taking", "time", "times", "timeline", "duration", "within", "تستغرق", "يستغرق", "مده", "المده", "مدتها", "مواعيد", "خلال", "وقت", "الوقت"],
  collect: ["collect", "collection", "pickup", "takeaway", "away", "take-back", "dispose", "disposal", "recycle", "recycling", "استلام", "نستلم", "تستلمون", "يستلم", "جمع", "التخلص", "تدوير"],
  furniture: ["furniture", "furnishings", "أثاث", "اثاث", "الأثاث", "اثاثنا", "أثاثنا", "أثاثك"],
  consult: ["consultation", "consultations", "consult", "appointment", "استشاره", "استشارات", "الاستشارات", "استشاريه"],
  design: ["design", "designer", "designers", "layout", "layouts", "تصميم", "التصميم", "تصميميه", "مصمم", "تصاميم"],
  privacy: ["privacy", "private", "server", "servers", "stored", "store", "storage", "data", "track", "tracking", "خادم", "خوادم", "الخادم", "خصوصيه", "بيانات", "تخزين", "ذاكره"],
  send: ["send", "sent", "sends", "transmit", "upload", "يرسل", "يُرسل", "ترسل", "ارسال", "الإرسال", "يرسلون"],
  question: ["question", "questions", "inquiry", "inquiries", "enquiry", "query", "سؤال", "سؤالي", "اسئله", "الاسئله", "استفسار", "استفسارات", "الاستفسارات"],
  order: ["order", "orders", "ordered", "purchase", "purchases", "طلب", "طلبات", "الطلبات", "طلبي", "طلبيه", "طلبنا"],
  reschedule: ["reschedule", "rescheduling", "postpone", "rebook", "rearrange", "جدوله", "الجدوله", "تاجيل", "تأجيل", "نؤجل"],
  install: ["install", "installation", "installed", "assemble", "assembly", "assembling", "تركيب", "التركيب", "تجميع"],
  care: ["care", "maintenance", "maintain", "servicing", "عنايه", "العنايه", "صيانه", "الصيانه"],
  material: ["material", "materials", "wood", "timber", "sustainable", "sustainability", "مواد", "المواد", "خشب", "استدامه", "مستدام"],
  repair: ["repair", "repairs", "fix", "fixed", "technician", "إصلاح", "اصلاح", "الإصلاحات", "تصليح", "فني"],
  week: ["week", "weeks", "اسبوع", "اسابيع", "أسبوعًا", "اسبوعا"],
  day: ["day", "days", "يوم", "ايام", "أيام", "يوما"],
  correct: ["correct", "correction", "corrections", "fix", "wrong", "mistake", "error", "تصحيح", "تصحيحها", "مصححه", "خطا", "خطأ"],
};

const CONCEPT_MAP: Map<string, string> = (() => {
  const m = new Map<string, string>();
  for (const [concept, forms] of Object.entries(CONCEPTS)) {
    for (const f of forms) {
      for (const part of f.split(/\s+/)) {
        const n = normalize(part);
        if (!n) continue;
        if (!m.has(n)) m.set(n, "§" + concept);
        const s = stem(n);
        if (!m.has(s)) m.set(s, "§" + concept);
      }
    }
  }
  return m;
})();

/** Map one surface word to its index term (concept, stem) or null if it is a stop-word. */
export function termOf(word: string, lang: Lang): string | null {
  const n = normalize(word);
  if (!n) return null;
  if (isStop(n, lang)) return null;
  const c = CONCEPT_MAP.get(n);
  if (c) return c;
  const s = stem(n);
  const c2 = CONCEPT_MAP.get(s);
  if (c2) return c2;
  if (s.length < 2 && !/\d/.test(s)) return null;
  return s;
}

export function terms(text: string, lang: Lang): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(WORD_RE)) {
    const t = termOf(m[0], lang);
    if (t) out.push(t);
  }
  return out;
}

/** Split text into sentences, keeping exact substrings (needed for verbatim quoting). */
export function sentences(text: string): string[] {
  const parts = text.match(/[^.!?؟]+[.!?؟]+(?=\s|$)|[^.!?؟]+$/g);
  return (parts || [text]).map((s) => s.trim()).filter(Boolean);
}

/** Tokenise with offsets so the UI can highlight matched words without HTML injection. */
export function tokensWithOffsets(text: string, lang: Lang) {
  const out: { start: number; end: number; term: string | null }[] = [];
  for (const m of text.matchAll(WORD_RE)) {
    const start = m.index ?? 0;
    out.push({ start, end: start + m[0].length, term: termOf(m[0], lang) });
  }
  return out;
}

const GREETING = /^\s*(hi|hello|hey|good (morning|afternoon|evening)|thanks|thank you|مرحبا|مرحبًا|اهلا|أهلا|أهلًا|السلام عليكم|شكرا|شكرًا|صباح الخير|مساء الخير)[\s!.,،؟?]*$/i;
export function isGreeting(text: string): boolean {
  return GREETING.test(text.trim());
}
