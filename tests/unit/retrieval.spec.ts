import { expect, test } from "@playwright/test";
import { SAMPLE_INQUIRIES } from "@/content/copy";
import { KB, PASSAGES, findPassage } from "@/content/kb";
import { answer } from "@/lib/retrieval";
import { detectLang, normalize, sentences, terms } from "@/lib/text";
import { SLA_PASSAGE, SLA_TEXT, triage } from "@/lib/triage";

test.describe("knowledge base integrity", () => {
  test("10 documents, every passage bilingual and uniquely identified", () => {
    expect(KB).toHaveLength(10);
    const ids = new Set<string>();
    for (const { doc, passage } of PASSAGES) {
      expect(passage.id.startsWith(doc.id + "-")).toBe(true);
      expect(ids.has(passage.id)).toBe(false);
      ids.add(passage.id);
      expect(passage.text.en.length).toBeGreaterThan(20);
      expect(detectLang(passage.text.ar)).toBe("ar");
      expect(detectLang(passage.text.en)).toBe("en");
    }
  });
});

test.describe("text processing", () => {
  test("Arabic normalisation unifies letter variants and diacritics", () => {
    expect(normalize("إرجاع")).toBe(normalize("ارجاع"));
    expect(normalize("الفاتورة")).toBe(normalize("الفاتوره"));
    expect(normalize("مُجانيّة")).toBe(normalize("مجانية"));
    expect(normalize("١٤")).toBe("14");
  });
  test("synonyms map across forms and languages", () => {
    expect(terms("deliveries", "en")).toEqual(terms("shipping", "en"));
    expect(terms("التوصيل", "ar")).toEqual(terms("delivery", "en"));
  });
  test("sentence splitting returns exact substrings", () => {
    for (const { passage } of PASSAGES) {
      for (const lang of ["en", "ar"] as const) {
        for (const s of sentences(passage.text[lang])) expect(passage.text[lang]).toContain(s);
      }
    }
  });
});

test.describe("answers", () => {
  for (const doc of KB) {
    for (const lang of ["en", "ar"] as const) {
      test(`${doc.code} suggested question (${lang}) is answered from ${doc.code}`, () => {
        const a = answer(doc.question[lang]);
        expect(a.kind).toBe("answer");
        expect(a.lang).toBe(lang);
        expect(a.sources[0]!.docId).toBe(doc.id);
      });
    }
  }

  const unknown = [
    "What is your CEO's phone number?",
    "ما رقم هاتف المدير التنفيذي؟",
    "Do you sell cars?",
    "What's the weather tomorrow?",
    "Who founded Calder & Sand?",
    "Do you offer financing?",
    "Do you deliver on weekends?",
    "هل تبيعون سيارات؟",
    "asdfgh qwerty",
  ];
  for (const q of unknown) {
    test(`declines: ${q}`, () => {
      const a = answer(q);
      expect(a.kind).toBe("none");
      expect(a.sources).toHaveLength(0);
      expect(a.segments).toHaveLength(0);
    });
  }

  test("every quoted sentence appears verbatim in the passage it cites", () => {
    const qs = [...KB.flatMap((d) => [d.question.en, d.question.ar]), "When is the support desk open?", "هل التركيب مجاني؟", "My chair arrived broken"];
    for (const q of qs) {
      const a = answer(q);
      for (const seg of [...a.segments, ...a.related]) {
        const src = a.sources[seg.cite - 1];
        expect(src, q).toBeTruthy();
        const p = findPassage(src!.passageId)!;
        expect(p.passage.text[a.lang], q).toContain(seg.text);
      }
    }
  });

  test("greetings and empty input are handled without sources", () => {
    expect(answer("Hello").kind).toBe("greeting");
    expect(answer("مرحبا").kind).toBe("greeting");
    expect(answer("   ").kind).toBe("empty");
    expect(answer("what is the").kind).toBe("empty");
  });

  test("results are deterministic", () => {
    expect(JSON.stringify(answer("How are fit-out projects billed?"))).toBe(JSON.stringify(answer("How are fit-out projects billed?")));
  });
});

test.describe("workflow triage", () => {
  const expected: Record<string, [string, string]> = {
    s1: ["delivery", "high"],
    s2: ["warranty", "medium"],
    s3: ["project", "medium"],
    s4: ["billing", "medium"],
    s5: ["returns", "medium"],
    s6: ["returns", "high"],
  };
  for (const s of SAMPLE_INQUIRIES) {
    test(`sample ${s.id} → ${expected[s.id]!.join(" / ")}`, () => {
      const t = triage(s.text)!;
      expect([t.category, t.priority]).toEqual(expected[s.id]);
      expect(t.lang).toBe(s.lang);
      expect(t.ref).toMatch(/^PREVIEW-[0-9A-F]{6}$/);
      if (t.grounding) expect(findPassage(t.grounding.passageId)!.passage.text[t.lang]).toContain(t.grounding.sentence);
    });
  }

  test("first-response targets are quoted from KB-04 §2", () => {
    const p = findPassage(SLA_PASSAGE)!.passage;
    for (const lang of ["en", "ar"] as const) for (const v of Object.values(SLA_TEXT[lang])) expect(p.text[lang]).toContain(v);
  });

  test("personal details are masked and order numbers kept", () => {
    const t = triage("Please call +44 20 7946 0000 or write to jo@example.com about CS-12345.")!;
    expect(t.entities).toEqual({ orders: ["CS-12345"], emails: 1, phones: 1 });
    expect(t.maskedText).not.toContain("example.com");
    expect(t.maskedText).not.toContain("7946");
    expect(t.reply).not.toContain("example.com");
  });

  test("'today' in Arabic is urgent, but 'day' alone is not", () => {
    expect(triage("وصلت الطاولة اليوم مكسورة")!.priority).toBe("high");
    expect(triage("الفاتورة فيها خطأ منذ يومين CS-11111")!.urgentHits).toEqual([]);
  });

  test("empty input produces no preview", () => {
    expect(triage("   ")).toBeNull();
  });
});

test("a pure question without an order number gets low priority", () => {
  expect(triage("Do you offer design consultations for a new office?")!.priority).toBe("low");
  expect(triage("هل تقدمون استشارة تصميم لمكتب جديد؟")!.priority).toBe("low");
});
