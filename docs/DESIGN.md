# Design notes — Quirell

## Commercial site (v2, 2026-11-30)

The single-page demo became a seven-page bilingual product site with the sandbox at `/{locale}/demo/`.

- **Information architecture.** Home → Product → Use cases → How it works (docs) → Security & privacy → About,
  plus the demo. The header has real page navigation (with `aria-current`), an "Open the demo" button, the
  language switch and the IYC link; under 1000 px the links move into a native `<details>` menu that works
  without JavaScript. The footer is a site map. Links are plain `<a>` (full page loads), so informational
  pages never prefetch the demo route or its engine.
- **Honesty system.** Four small labels, used consistently: *In the demo* (teal, filled) for implemented
  behaviour, *Simulated* (teal outline) on anything produced by the engine, *Fictional* for Calder & Sand, and
  *Illustrative — not implemented* (brass, dashed) for production needs and future ideas. Comparison tables
  tint the "production would need" column. The bilingual disclosure now reads "IYC self-initiated concept",
  states "not client work and not a product on sale", and is on every page.
- **Evidence over decoration.** Previews are produced by the real engine at build time, so every quote on a
  marketing page is exactly what the demo answers (an e2e test checks each quote against its passage). Visuals
  are the static SVG knowledge map (drawn from the knowledge base), an HTML/CSS step flow that mirrors in RTL,
  and real WebP captures of the demo UI on the product page. No 3D, stock imagery or generated photography.
- **Editorial layouts, not card grids.** Hero with a live-looking (static) console; a three-step flow on a
  rule line; numbered use-case rows; two-column splits that alternate; spec tables read from code; a docs page
  with a sticky contents column; FAQ as native disclosures.
- **Mobile density.** The disclosure shows a short sentence per language under 760 px (both languages stay
  visible); the header collapses to brand + language + menu; the demo console shows a compact "Simulated · not a
  live model" pill in its toolbar so the label stays with the conversation when the section badge scrolls away;
  suggestion chips become one horizontally scrollable row; answer text and padding are tightened. The sticky
  header background is now opaque enough that content doesn't show through.
- **Direction.** All new layout uses logical properties; reading-direction arrows switch (→ / ←); references
  such as `KB-04 §2`, percentages and code are isolated with `<bdi>`/`dir="ltr"` inside Arabic text.
- **Fixes found in review.** Arabic words inside a monospaced, letter-spaced run (the trace meter's "needed"
  label) lost their joining; that label now uses the Arabic sans with no tracking.

The sections below describe the demo and are unchanged except where noted.


## Identity

- **Fictional client:** Calder & Sand (Arabic: «كالدر وساند»), a workspace furniture and fit-out company.
  Chosen because its policies (delivery, returns, warranty, billing, projects) are concrete, easy to
  verify by eye, and typical of what a business would put behind an assistant.
- **Assistant:** *Quirell* (renamed from Quirell on 2026-12-04 after a trademark knockout; the same Latin name is used in Arabic). The knowledge map keeps the orrery metaphor: an orrery is a mechanical model whose moving parts
  you can see. That fits an assistant whose reasoning is inspectable.
- **Concept disclosure** ("IYC self-initiated concept") sits directly under the header on every page, in both languages at
  once (page language first). It repeats in the engine badge, the "How it works" limits list,
  the ticket stamp and the footer.

## Visual language: "observatory paper"

- Warm ivory paper (`#F4F0E8`) and ink (`#17191E`) for an editorial, calm tone, instead of a dark "AI
  dashboard".
- **One** night-blue surface: the conversation console. It is the instrument, and everything around
  it is documentation.
- **Amber (`#E2AE5A`) is reserved for evidence**: the index core, cited nodes on the map, citation
  badges, source numbers and highlighted matched words. Teal marks system state (engine badge, passing
  coverage, focus rings on paper).
- Type: Instrument Serif (EN display) and Noto Naskh Arabic (AR display) for headings; IBM Plex Sans / IBM Plex
  Sans Arabic for text; IBM Plex Mono for IDs, labels and scores. Mono uppercase labels switch to the
  Arabic sans (no uppercase, no tracking) on Arabic text.
- Contrast (WCAG 2 formula, computed from the hex tokens with a script; not an automated page audit):
  muted `#5B5F6A` on paper 5.62:1 (5.14:1 on `#ECE6DA`); brass `#84561C` on paper 5.55:1; night-muted
  `#A9ADB6` on night 8.14:1; amber on night 9.10:1; ink on amber buttons 8.74:1; teal on teal-soft
  6.49:1; placeholder `#8E929B` on `#181C22` 5.48:1; high-priority red on its pill 6.00:1.

## The knowledge map (why not WebGL)

The brief allows an optional "lightweight interactive orb or data visualisation". A DOM/SVG orrery
does this job without a 3D runtime:

- 10 document nodes on 3 rings (support/about; orders & money; studio & care), slowly counter-rotating
  (one turn per 150–280 s).
- One `requestAnimationFrame` loop writes three CSS custom properties. It runs **only** while the map
  is on screen (IntersectionObserver), the tab is visible, motion isn't paused and
  `prefers-reduced-motion` isn't set. Nodes counter-rotate so labels stay upright.
- Nodes are real `<button>`s with full accessible names ("Warranty. Ask about: How long is the warranty
  on chairs?"). A visible **Pause motion** toggle (`aria-pressed`) satisfies WCAG 2.2.2 and is saved
  as a preference.
- Drag: horizontal pointer movement turns the rings; `touch-action: pan-y` keeps vertical page scroll.
  A 6 px threshold separates drags from clicks.
- With WebGL disabled nothing changes, because nothing uses it. This is tested in the `no-webgl` project.

Three.js / React Three Fiber were deliberately **not** used: they would add a large deferred bundle,
a fallback path and GPU variability for no gain in meaning.

## Retrieval and honesty rules

- Per-language BM25 index (k1 1.2, b 0.75) over 26 passages. Title ×2, heading ×1.5 and body ×1 term
  weights.
- Normalisation: NFKC, lower-case, Arabic diacritics/tatweel removed, أ/إ/آ→ا, ى→ي, ة→ه, ؤ→و, ئ→ي,
  Arabic-Indic digits → ASCII, light affix stripping (EN and AR). A short hand-written synonym list
  maps word forms to shared concepts (e.g. *delivery/shipping/التوصيل/شحن*). It is a visible, finite
  list in `src/lib/text.ts`, not a model.
- **Refusal gate:** answer only if the best passage covers ≥ 55 % of the question's IDF-weighted
  vocabulary **and** scores ≥ 1.6. Otherwise reply "I couldn't find this… so I won't guess" and list the
  library's topics. Those are document titles offered as next steps, never citations.
- Answers are **verbatim sentences** from the cited passage (unit-tested), and a second passage is
  cited only if it scores ≥ 85 % of the first.
- The answer is given in the **language of the question**, from that language's library, with a note
  when it differs from the page language.

## Workflow simulation

Deterministic keyword weights per queue, one explainable combination rule ("arrived + damaged → returns"),
urgency words (matched on surface forms so «اليوم» "today" ≠ any «يوم» "day"), and a "question only"
rule for low priority. Response targets are quoted from KB-04 §2 and linked. E-mails and phone numbers are
masked before anything is displayed. The final step is always **Awaiting human review**. Nothing can be
sent.

## Accessibility & interaction

- Semantic landmarks, one `h1`, labelled sections, a skip link, `lang`/`dir` on the page **and** on any
  mixed-language fragment (answers, samples, disclosure, drafts).
- Logical CSS properties throughout, so RTL mirrors without overrides. User text uses `dir="auto"`.
- `role="log"` conversation with polite live updates. Status messages use `role="status"`. Focus
  moves deliberately (citation → source card, "Open in library" → passage, reset → input).
- Keyboard: Enter sends, Shift+Enter adds a new line, IME composition is respected, and all controls
  are native buttons/links.
- Reduced motion disables map rotation, halo breathing, transitions and smooth scrolling, and the
  ticket steps resolve immediately.
- Touch targets are ≥ 32 px (most ≥ 38–44 px). The layout is verified from 320 px upward with no page-level
  horizontal scroll. The nav row and library index scroll horizontally on small screens, with an edge fade.
- Forced-colours mode keeps borders on key controls.

## State

- Locale: in the URL (`/en/…`, `/ar/…`), remembered in `localStorage` when switched; `/` redirects to it.
  The switch keeps the current page and `#section`.
- Display preferences (trace, read-aloud buttons, motion): `localStorage`.
- Conversation: `sessionStorage` (this tab only). Only the question strings are stored, and answers are
  recomputed deterministically.
- Deep links: `/{locale}/demo/?q=…` asks once and is removed from the URL. `/{locale}/demo/#kb-03-2` opens a
  library passage. The pre-v2 forms on `/{locale}/` are forwarded to the demo.
- All storage access is wrapped in try/catch, so the demo works with storage blocked.

## Known trade-offs

- Keyword retrieval misses paraphrases that the synonym list doesn't cover. That limitation is
  stated in the UI.
- No dark theme. The design commits to one calm light palette with a single dark console.
- The orrery labels can briefly overlap as rings pass each other. Hover/focus lifts a node above
  its neighbours.
