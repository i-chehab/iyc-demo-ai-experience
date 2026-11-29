# Delivery report — IYC D08 · AI Interactive Experience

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
