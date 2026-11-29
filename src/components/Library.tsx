"use client";
import { useEffect, useState } from "react";
import { COPY } from "@/content/copy";
import { KB, type Lang } from "@/content/kb";
import { libraryStore, useMediaQuery, useStore } from "@/lib/stores";

const ID_RE = /^kb-\d\d(?:-\d+)?$/;

export function Library({ locale }: { locale: Lang }) {
  const t = COPY[locale].library;
  const lib = useStore(libraryStore);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const lang: Lang = lib.lang ?? locale;
  const [flash, setFlash] = useState<string | null>(null);

  // Deep links such as /en/#kb-03-2 open the right document.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!ID_RE.test(id)) return;
      const docId = id.split("-").slice(0, 2).join("-");
      libraryStore.set((s) => ({ ...s, docId, focus: id.length > 5 ? id : null, nonce: s.nonce + 1 }));
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  // Reveal and focus a requested passage after the panel switches.
  useEffect(() => {
    if (!lib.nonce) return;
    const id = lib.focus ?? lib.docId;
    const raf = requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      el.focus({ preventScroll: true });
      if (lib.focus) {
        setFlash(lib.focus);
        window.setTimeout(() => setFlash((f) => (f === lib.focus ? null : f)), 1800);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [lib.nonce, lib.focus, lib.docId, reduced]);

  return (
    <div className="library">
      <div className="lib-toolbar">
        <span className="muted" id="lib-lang-label">
          {t.viewIn}
        </span>
        <div className="segmented" role="group" aria-labelledby="lib-lang-label">
          {(["en", "ar"] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => libraryStore.set((s) => ({ ...s, lang: l }))}
              lang={l}
            >
              {l === "en" ? "English" : "العربية"}
            </button>
          ))}
        </div>
      </div>
      <div className="lib-grid">
        <nav aria-label={t.docs} className="doc-index-wrap">
          <ul className="doc-index">
            {KB.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  aria-current={lib.docId === d.id ? "true" : undefined}
                  onClick={() => libraryStore.set((s) => ({ ...s, docId: d.id, focus: null }))}
                >
                  <span className="mono">{d.code}</span>
                  <span lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
                    {d.title[lang]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="doc-panels">
          {KB.map((d) => (
            <article
              key={d.id}
              id={d.id}
              className="doc"
              hidden={lib.docId !== d.id}
              lang={lang}
              dir={lang === "ar" ? "rtl" : "ltr"}
              tabIndex={-1}
              aria-labelledby={`${d.id}-title`}
            >
              <header className="doc-head">
                <span className="mono doc-code">
                  {d.code} · {d.passages.length} {COPY[lang].library.passages}
                </span>
                <h3 id={`${d.id}-title`} className="doc-title">
                  {d.title[lang]}
                </h3>
              </header>
              {d.passages.map((p, i) => (
                <section key={p.id} id={p.id} className="passage" tabIndex={-1} data-flash={flash === p.id}>
                  <h4 className="passage-heading">
                    <span className="mono passage-code">§{i + 1}</span> {p.heading[lang]}
                  </h4>
                  <p className="passage-text">{p.text[lang]}</p>
                </section>
              ))}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
