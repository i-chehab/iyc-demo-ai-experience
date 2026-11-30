# Delivery report — IYC D08 · ORRERY commercial website (v2)

Date: 2026-11-30 · Branch: `claude/zealous-shannon-ovm6b0` · Started from `claude/peaceful-curie-c32yb5` at
`9e19336`; the specified baseline `e245b8c` was verified to be an ancestor of HEAD before any change.
Nothing has been deployed, published, merged or opened as a pull request.

## Summary

Orrery is now a seven-page bilingual product website for a fictional knowledge-desk concept, with the
existing interactive sandbox preserved at `/{locale}/demo/`. The site explains, accurately, that the engine
is deterministic local keyword retrieval (BM25) plus rule-based workflow simulation — not a live language
model — and separates implemented behaviour from production requirements and future ideas with consistent
labels. The bilingual "IYC self-initiated concept" disclosure is on every page.

Stack and package manager unchanged (Next.js 16.4.6 static export, React 19.3.1, pnpm 10.28.0, pinned
versions). **No dependencies were added.** No LLM API, RAG service, embeddings, credentials, analytics or
integrations were introduced.

## Route inventory (14 localized pages + root chooser + 404)

| Route (`en` and `ar`) | Content |
| --- | --- |
| `/{l}/` | Home: value proposition, build-time answer preview, knowledge → answer → action flow, ticket preview, use-case rows, refusal example, static SVG knowledge map, security summary, IYC CTA. Also forwards legacy links. |
| `/{l}/product/` | Capabilities with real UI captures; specifications read from code (10 documents, 26 passages, BM25 k1 1.2 / b 0.75, gate 55 % / 1.6, second source 85 %, 6 queues + general, 34 synonym groups); sandbox-vs-production table; future possibilities labelled *Illustrative — not implemented*. |
| `/{l}/use-cases/` | Customer support, internal knowledge, operations intake: synthetic questions and inquiries run through the engine at build time (answers, refusals, ticket previews), the passages each case draws on, and what a real deployment would add. No customer results. |
| `/{l}/docs/` | Getting started, matching & synonyms, library table, citations & quote fidelity, scoring & refusal gate with worked examples, workflow rules (queues, weights, urgency words, response targets, masking), limitations, example questions, FAQ, running locally. |
| `/{l}/security/` | Actual behaviour (local processing, no submission, no microphone, no third parties, no accounts/forms), storage keys and lifetimes, read-aloud behaviour, masking limits with real outputs, explicit non-claims (GDPR/PDPL, certification, encryption at rest, SSO, tenant isolation, audit, anonymisation), production requirements listed separately as illustrative. |
| `/{l}/about/` | Why IYC built it, the fictional company, principles, what Orrery is not (no pricing, sign-up, customers), contact via https://iyc.global/ (new tab; no form). |
| `/{l}/demo/` | The existing sandbox: chat, sources, trace, refusal, workflow preview, copy/review, knowledge map, library, display options, optional read-aloud; in-page sub-navigation. |

**Preserved links:** `/{l}/#assistant`, `#workflow`, `#method`, `#library`, `#kb-xx-y` and `?q=` are forwarded
to `/{l}/demo/` with the same hash/query; `#business` goes to `/{l}/use-cases/`. Storage keys
(`orrery:locale`, `orrery:prefs`, `orrery:chat`) are unchanged, so saved settings carry over.

## What changed in the demo itself

Kept intact apart from: the route (`/demo/`), a compact "Simulated · not a live model" pill in the console
toolbar, mobile readability tweaks (single scrollable row of suggestions, tighter padding, full-width
messages), an Arabic letter-joining fix in the trace meter label, and read-aloud now preferring a voice the
browser reports as on-device (`localService`) when one exists. Engine constants were exported (not changed)
so the docs can quote them.

## Verification (final run, this container)

| Check | Command | Result |
| --- | --- | --- |
| Frozen install | `pnpm install --frozen-lockfile` | Pass (lockfile unchanged) |
| Lint | `pnpm lint` | Pass (0 problems) |
| Typecheck | `pnpm typecheck` | Pass |
| Production build | `pnpm build` | Pass. 14 localized pages + `/` + 404, static export. ~11 s wall |
| Unit | `--project=unit` | 47 passed |
| Desktop e2e (1366×900 Chromium) | `--project=desktop` | 54 passed, 1 skipped (mobile-menu test, mobile only) |
| Mobile e2e (Pixel 7 emulation) | `--project=mobile` | 44 passed, 1 skipped (desktop-nav test, desktop only) |
| No-WebGL e2e | `--project=no-webgl` | 1 passed |
| **Total** | `pnpm test` (after build) | **146 passed, 0 failed, 11 skipped** (9 screenshot tests skip unless `SHOTS=1`), ~81 s |
| Screenshots | `pnpm shots` | 4 capture tests passed, 21 images |

All existing regression tests were kept; their URLs were moved to `/{l}/demo/` and two expectations were
updated for the new route (`?q=` now ends on `/en/demo/`; the language switch keeps `/demo/`). One existing
accessibility check was adjusted to read `textContent` for links inside the closed mobile `<details>` menu
(their `innerText` is empty while hidden).

New `tests/e2e/site.spec.ts` (desktop and mobile) covers:

- every route EN/AR: 200, `lang`/`dir`, exactly one `h1`, distinct titles and descriptions (14 each),
  canonical, `hreflang` en/ar, `og:url`, `noindex`, visible bilingual disclosure, skip-link target;
- header navigation through every page with `aria-current`; the no-JS `<details>` mobile menu;
- EN↔AR switching that keeps the page and `#hash` and remembers the locale;
- legacy deep links (`#assistant`, `#workflow`, `#method`, `#library`, `#business`, `#kb-06-3`, `?q=`);
- **informational pages load no engine/knowledge-base JavaScript** (response bodies scanned); the demo does;
- every build-time quote on home, use cases and docs is a verbatim part of the passage it cites;
- a use-case question opens the demo and cites the same passage; a declined example declines live;
- docs table = 10 documents / 26 passages, matching `KB`/`PASSAGES`;
- the security page shows real masking output, including unmasked names/addresses;
- 320 px: no horizontal overflow on all 7 pages × 2 locales;
- accessibility basics on informational pages: landmarks, named links/buttons/summaries, image `alt`, labelled
  SVG, first heading `h1`, no heading-level skips, no duplicate ids;
- all links, images, icons, manifest and OG images resolve; the only external destination is `https://iyc.global/`;
- a unique string typed into chat and workflow appears in **no** request URL or body;
- with JavaScript disabled: all informational pages render, FAQ disclosures open, previews are present;
- console errors / uncaught exceptions fail every test (existing fixture).

Not covered: real touch devices, Safari, Firefox, screen readers, real GPUs (none is used), real speech
voices (read-aloud is tested with a stubbed `speechSynthesis`), and automated WCAG audits (no axe dependency
was added). Contrast for new colour pairs was computed from tokens with the WCAG 2 formula: simulated pill
`#9FD0CB` on night 10.77:1; brass on `#ECE6DA` 5.08:1; ink-2 on `#E1D9C9` (declined tag) 7.76:1; teal links on
paper 7.48:1 and on `#ECE6DA` 6.84:1; muted on card 6.07:1.

## Measurements (`pnpm measure`, production export)

| Route | HTML gzip | Initial JS (gzip / brotli) | CSS gzip |
| --- | --- | --- | --- |
| `/en/` · `/ar/` | 15.6 · 17.9 KB | **170.7 KB** / 147.1 KB (7 files) | 11.8 KB |
| `/en/product/` · `/ar/product/` | 13.7 · 16.9 KB | 170.7 KB | 11.8 KB |
| `/en/use-cases/` · `/ar/use-cases/` | 11.4 · 14.1 KB | 170.7 KB | 11.8 KB |
| `/en/docs/` · `/ar/docs/` | 21.6 · 24.3 KB | 170.7 KB | 11.8 KB |
| `/en/security/` · `/ar/security/` | 10.4 · 12.3 KB | 170.7 KB | 11.8 KB |
| `/en/about/` · `/ar/about/` | 8.7 · 9.1 KB | 170.7 KB | 11.8 KB |
| `/en/demo/` · `/ar/demo/` | 16.3 · 17.4 KB | **200.2 KB** / 172.1 KB (8 files) | 11.8 KB |

- **Budget (≤ 250 KB gzip initial JS): met on every route.** Informational pages ship only the Next.js/React
  runtime and the language switch (170.7 KB); the demo route adds one ~29.5 KB gzip chunk with the engine,
  knowledge base and interactive components. That chunk is route-split (loaded only on `/demo/`), not
  deferred within the demo page — the demo still server-renders its full UI.
- CSS grew from 8.0 to 11.8 KB gzip (one shared stylesheet).
- UI captures (WebP, lazy-loaded, product page only): 22.5–95.3 KB each, 439 KB for all eight; a visitor
  downloads only the four for their locale as they scroll.
- Figures are byte sizes of the static files measured with Node's zlib, not field performance data.

## Visual evidence (`docs/screenshots/commercial-v2/`)

Desktop: 1440×900 at device scale 2. Mobile: Pixel 7 emulation. All captured with reduced motion.
The v1 set in `docs/screenshots/` was not regenerated or changed.

| File | Shows |
| --- | --- |
| `01-en-desktop-home-hero.png` | Home hero, disclosure, build-time answer preview |
| `02-en-desktop-home-knowledge-to-action.png` | Three-step flow and start of the ticket section |
| `03-en-desktop-product-cited-answers.png` | Product capability rows with real UI captures |
| `04-en-desktop-product-sandbox-vs-production.png` | Sandbox vs production table (illustrative column) |
| `05-en-desktop-use-cases-support.png` | Support use case: answers, a refusal, cited sources |
| `06-en-desktop-docs-scoring-gate.png` | Docs contents column, BM25 parameters and gate |
| `07-en-desktop-security-masking-limits.png` | Masking table with real outputs and limits |
| `08-en-desktop-about.png` | About hero |
| `09-en-desktop-demo-answer-sources.png` | Demo: quoted answer, source card, trace |
| `10-ar-desktop-home-hero.png` | Arabic home (RTL) |
| `11-ar-desktop-use-cases-operations.png` | Arabic operations use case with ticket previews |
| `12-ar-desktop-docs-workflow-rules.png` | Arabic workflow rules table |
| `13-ar-desktop-demo-ticket-preview.png` | Arabic demo ticket preview |
| `14-en-mobile-home.png` · `17-ar-mobile-home.png` | Mobile home, compact bilingual disclosure |
| `15-en-mobile-menu-open.png` | No-JS-capable mobile menu, current page marked |
| `16-en-mobile-demo-chat.png` · `18-ar-mobile-demo-chat.png` | Mobile chat with the simulation label visible |
| `19-ar-mobile-security-storage.png` | Arabic storage table (scrollable region) |
| `20-en-320-use-cases.png` | 320 px layout |
| `21-en-desktop-docs-faq-no-javascript.png` | Docs FAQ opened with JavaScript disabled |

**Visual review (one pass).** Fixed: two-column check lists cramped inside split layouts (now one column);
refusal previews ending in a colon with no topics (topics now listed); the "cited answers" capture was a
two-column screenshot too small to read (now the console alone); the sticky header/sub-nav overlapping element
captures (hidden during capture); Arabic joining broken in the trace meter label; mobile chat screenshots that
scrolled the simulation label under the sticky bars (offset corrected). Remaining, accepted: product captures
are scaled to ~60 % in their column, so their small text is best read in the live demo; tall captures are
cropped from the top at 760 px.

## Limitations and honest notes

- The engine, its thresholds and the workflow rules are unchanged from v1 and were tuned on the sample
  questions only. Paraphrases can be missed; plausible questions can be declined.
- Masking is two regular expressions (e-mails, ≥ 8-digit sequences). It is described as such and never as
  anonymisation.
- Read-aloud depends on device voices; online voices supplied by some browsers may send text to the browser
  vendor's service when the user presses Listen. The site discloses this and prefers on-device voices, but
  cannot guarantee it.
- Testing is Chromium-only (desktop and Pixel 7 emulation). No Safari, Firefox, real-device or GPU testing
  was performed.
- Canonical/OG absolute URLs use `NEXT_PUBLIC_SITE_URL` (default `http://localhost:4178`); `noindex` is kept.

## Release prerequisites (not done)

1. Owner approval of the copy in both languages (an Arabic-native editorial review is recommended).
2. Choose a static host; build with `NEXT_PUBLIC_SITE_URL=https://<host>`.
3. Decide whether to remove `noindex` (`src/lib/meta.ts`, `app/[locale]/layout.tsx`, `app/(root)/layout.tsx`).
4. Optional: cross-browser and real-device checks, and a screen-reader pass.

## Blockers

None for local or cloud preview.

## Run commands

```bash
pnpm install --frozen-lockfile
```

```bash
pnpm lint && pnpm typecheck && pnpm build
```

```bash
pnpm test
```

```bash
pnpm measure
```

```bash
pnpm shots
```

```bash
node scripts/serve.mjs --host 0.0.0.0 --port 4178
```

---

# v1 report (2026-11-29) — single-page demo

_Preserved for reference. Routes and figures below describe the original site, where the demo lived at `/{locale}/`._

Date: 2026-11-29 · Branch: `claude/peaceful-curie-c32yb5` (the repository was empty at start; this is
the first commit on the branch). Nothing has been deployed or merged.

## Summary

A complete static EN/AR website ("Orrery", for the fictional Calder & Sand) with:

- a local, deterministic BM25 knowledge assistant: verbatim quoted answers with citations, a refusal gate,
  suggested questions, reset, retrieval trace and EN/AR queries on either page;
- an inquiry → classification → ticket **preview** workflow that never sends anything;
- an accessible SVG/CSS knowledge map (no WebGL), a bilingual document library, method and
  business-use sections, and an IYC CTA to <https://iyc.global/>;
- optional browser read-aloud (off by default, click-only, with a fallback), with no microphone use.

## Environment checks (start of session)

| Item | Result |
| --- | --- |
| Node | v22.23.5 |
| pnpm | 10.28.0 |
| Browser | Playwright 1.63 Chromium pre-installed (`/opt/pw-browsers`) |
| Blender | **Not installed** → no 3D renders; procedural SVG/HTML assets rendered by Chromium instead |
| GPU | None assumed; CPU-only container (4 vCPU) |
| ImageMagick | Available (used only to view screenshots during review) |

## Stack

Next.js 16.4.6 (App Router, `output: "export"`, Turbopack build), React 19.3.1, TypeScript 5.9.3,
plain CSS, ESLint 9 + `eslint-config-next`, Playwright 1.63.0. Fonts are self-hosted via `@fontsource`.
No runtime dependencies beyond Next/React and the font packages. TypeScript 5.9 and ESLint 9 were
pinned instead of the newest majors because `typescript-eslint` declares support for TypeScript
< 6.1.

## Verification (final run, this container)

| Check | Command | Result |
| --- | --- | --- |
| Lint | `pnpm lint` | Pass (0 problems) |
| Typecheck | `pnpm typecheck` | Pass |
| Production build | `pnpm build` | Pass. Static pages `/`, `/en/`, `/ar/`, 404. ~7 s wall (clean) |
| Unit tests | `--project=unit` | 47 passed |
| Desktop e2e (1366×900 Chromium) | `--project=desktop` | 30 passed |
| Mobile e2e (Pixel 7 emulation) | `--project=mobile` | 20 passed |
| No-WebGL e2e (`--disable-webgl --disable-3d-apis`) | `--project=no-webgl` | 1 passed |
| **Total** | `pnpm test` (after build) | **98 passed, 0 failed, 0 skipped**, 27.5 s |
| Screenshots | `pnpm shots` | 5 capture tests passed, 12 images |

The screenshot project is excluded from `pnpm test` (`test.skip` unless `SHOTS=1`). The total of 103
listed tests includes these 5.

### What the tests cover

- **Known questions:** every document's suggested question, in both languages, is answered from that
  document (20 cases).
- **Unknown questions:** 9 out-of-scope questions (EN/AR, gibberish, plausible-but-uncovered such as
  "Do you deliver on weekends?") are declined with no sources.
- **Source correspondence:** every quoted sentence is a verbatim substring of the passage it cites
  (unit). In the browser, the quoted text ⊂ source card text = library passage text, and the citation
  button focuses its card.
- **EN/AR:** `lang`/`dir`, Arabic answers on both pages (RTL body plus a language note), Arabic
  normalisation (hamza forms, taa marbuta, diacritics, Arabic-Indic digits), and Arabic workflow drafts.
- **Reset** clears the log, empties session storage and returns focus. The conversation survives a reload in
  the same tab.
- **Workflow:** queue, priority, order number, "not created, not sent" stamp, SLA quoted from KB-04 §2,
  copy-as-JSON (clipboard), mark-reviewed, and **zero network requests** during workflow actions. All 6
  samples have expected queue and priority. PII masking (email/phone) is covered.
- **Safe rendering:** an `<img onerror>` / `<script>` / `<b>` payload in both inputs is shown as text.
  No elements are created and no script runs.
- **Keyboard:** Enter sends, Shift+Enter adds a new line, and the reset is reachable and operable by keyboard.
- **Accessible names** for all buttons, links and fields (EN/AR, desktop and mobile).
- **Links:** every in-page `#anchor` exists, same-origin links return 200, and the only external link is
  `https://iyc.global/`.
- **No external requests** during normal use of both locales.
- **320 px:** no horizontal page overflow on EN and AR with an answer and a ticket preview shown.
- **Reduced motion:** the map doesn't rotate, the toggle is disabled, and the workflow completes instantly.
- **Motion:** the map rotates by default and stops when paused (`aria-pressed`).
- **State:** the locale switch keeps the `#section`, is remembered, and `/` redirects to it (default EN).
  Display preferences persist. `?q=` deep link and `#kb-06-3` library deep link both work.
- **Read-aloud:** a stubbed `speechSynthesis` confirms no speech before opt-in plus click, the correct
  `lang`, and a no-voice notice. With speech unsupported, no Listen buttons appear and a note is shown.
- **Touch:** the map has `touch-action: pan-y`, verified by computed style. Actual finger gestures were
  not exercised on a device.
- **Console:** every e2e test fails on any console error or uncaught exception. None occurred.
- **Assets:** OG images, icons and manifest are served (200), and OG/hreflang/x-default metadata is present.

## Measurements (`pnpm measure`, production export)

| Metric | `/en/` | `/ar/` |
| --- | --- | --- |
| HTML | 66.7 KB raw · 15.4 KB gzip | 76.6 KB raw · 16.6 KB gzip |
| Initial JS (7 files) | 641.0 KB raw · **199.8 KB gzip** · 171.8 KB brotli | same |
| CSS (2 files) | 35.7 KB raw · 8.0 KB gzip | same |
| Font files downloaded on load* | 7 files · 160.6 KB | 9 files · 315.8 KB |
| DOMContentLoaded / load* | 164 ms / 228 ms | 109 ms / 200 ms |

\* Measured with headless Chromium against the local static server on `127.0.0.1` (no network
latency, no HTTP compression from that server). This only shows that nothing blocks. It is **not** a
real-world or real-phone performance figure.

- **JS budget (≤ 250 KB compressed, initial):** met at 199.8 KB gzip. Roughly 30 KB gzip of this is
  the app itself (components, retrieval, the bilingual knowledge base and copy). The rest is the
  Next.js/React runtime. A `next build --webpack` comparison gave 198.5 KB gzip, so the bundler
  choice doesn't materially change this.
- **3D / model budget:** not applicable. There is no 3D runtime, model or texture, and no deferred bundle.
- **Images:** `og-en.png` 124.9 KB, `og-ar.png` 110.9 KB, `icon-512.png` 29.6 KB, `icon-192.png`
  10.3 KB, `apple-icon.png` 9.6 KB, `favicon.svg` 0.5 KB. There is no video.
- 24 font files (825 KB total) are emitted to `_next/static/media`. Each page fetches only the
  `unicode-range` subsets and weights it uses (see the table above).

## Screenshots (`docs/screenshots/`)

Desktop shots are 1440×900 viewports at device scale 2. Mobile shots use Pixel 7 emulation. The
320 px shot is at scale 2.

| File | Shows |
| --- | --- |
| `01-en-desktop-hero.png` | EN hero, bilingual disclosure, knowledge map |
| `02-en-desktop-answer-sources.png` | Quoted answer, source card with highlights, retrieval trace |
| `03-en-desktop-no-answer.png` | Declined question with topic suggestions and failing coverage meter |
| `04-en-desktop-workflow-ticket.png` | Inquiry → ticket preview (queue, priority, SLA citation, signals) |
| `05-ar-desktop-hero-map-cited.png` | AR hero (RTL) with the cited document lit on the map |
| `06-ar-desktop-answer-sources.png` | Arabic answer, Arabic source card and trace |
| `07-ar-desktop-workflow-ticket.png` | Arabic ticket preview (returns, high priority) |
| `08-en-mobile-hero.png` | Mobile hero and disclosure |
| `09-en-mobile-chat.png` | Mobile conversation |
| `10-ar-mobile-chat.png` | Mobile Arabic conversation |
| `11-en-320-library.png` | 320 px library view |
| `12-en-no-webgl-reduced-motion.png` | Fallback check: WebGL disabled + reduced motion, map still functional |

**Visual review (one pass):** I inspected all 12 screenshots and fixed four things:
1. Overlapping orbit labels at the start position on mobile (start angles re-spaced).
2. A two-column wrap of the "can't answer" chip on small screens.
3. A duplicate citation badge when both quoted sentences come from one passage.
4. No hint that the mobile nav row scrolls (edge fade added).

The Open Graph images were also fixed: the fonts weren't loading in the first render and the Arabic
labels overlapped their dots. No further audit cycles were run.

## Assets

Everything is procedural or original; see `ASSET_LICENSES.md`. The OG images and icons are rebuilt by
`pnpm assets` (Chromium renders an HTML/SVG template with the same OFL fonts). Blender was unavailable,
and 3D was not needed for this design.

## Security & privacy

- No API keys, secrets, `.env` files, analytics or third-party requests. A grep for key/secret/token
  patterns over the source found none. Next.js build telemetry is disabled in the scripts.
- User text is rendered only through React text nodes. The single `dangerouslySetInnerHTML` is a
  static, hard-coded locale-redirect script on `/`, with no user input.
- Conversation storage stays in `sessionStorage`; preferences and locale are in `localStorage`. All
  storage access is guarded.
- Robots are set to `noindex, nofollow` (concept demo).

## Limitations & honest notes

- The "AI" is keyword retrieval plus a hand-written synonym list. Unusual paraphrases can be missed,
  and plausible-sounding questions may be declined. The UI says so.
- Workflow classification is rule-based and tuned on the included samples. It is not an evaluated
  classifier.
- Mobile results come from Chromium device emulation, not real phones. No Safari/Firefox runs were made
  (only Chromium is installed here).
- Read-aloud was tested with a stubbed `speechSynthesis`. Real voice availability (especially Arabic)
  depends on the user's OS/browser.
- Canonical/OG absolute URLs default to `http://localhost:4178` until `NEXT_PUBLIC_SITE_URL` is set at
  build time.
- `next.config.ts` enables `experimental.globalNotFound`, which provides a 404 page with two root layouts.
- No deployment configuration beyond the static `out/` directory and the bundled `scripts/serve.mjs`.

## Remaining blockers

None for local or cloud preview. Publication would need a chosen host and `NEXT_PUBLIC_SITE_URL`.

## Production commands

```bash
pnpm install --frozen-lockfile
```

```bash
pnpm build
```

```bash
node scripts/serve.mjs --host 0.0.0.0 --port 4178
```
