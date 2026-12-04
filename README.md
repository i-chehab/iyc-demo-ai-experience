# Quirell — grounded knowledge desk (IYC self-initiated concept)

A bilingual (English / Arabic) product website and interactive sandbox for **Quirell**, a concept for a
knowledge desk that answers only from approved documents, quotes and cites them, declines when they are
silent, and prepares work for human review. It runs on the library of **Calder & Sand**, a fictional
workspace company.

> **Disclosure.** Quirell is an IYC self-initiated concept — not client work and not a product on sale.
> The company, its documents and all sample data are fictional. The "AI" is **deterministic local keyword
> retrieval (BM25) and rule-based workflow simulation** in the browser — **not a live language model**, not
> a RAG service and not an embedding search. No API keys, no external calls, no real integrations. The site
> sends nothing you type anywhere, and no ticket is ever created or sent.

## Site map

Every page exists at `/en/…` and `/ar/…` (RTL). `/` redirects to the remembered or browser language.

| Route | Purpose |
| --- | --- |
| `/{en,ar}/` | Home: knowledge → answer → action narrative, build-time product previews, use-case rows, refusal example, static knowledge map, security summary, IYC call to action |
| `/{en,ar}/product/` | What the sandbox does (retrieval, cited answers, refusal, workflow preview, library/map, language & access) with real UI captures; specifications read from code; sandbox-vs-production table; clearly labelled future possibilities |
| `/{en,ar}/use-cases/` | Customer support, internal knowledge, operations intake — synthetic questions and ticket previews run through the engine at build time, the passages they cite, and what a real deployment would add |
| `/{en,ar}/docs/` | Getting started, keyword matching and synonyms, the 10-document / 26-passage library, citations, BM25 scoring and the refusal gate, workflow rules, limitations, example questions, FAQ, running locally |
| `/{en,ar}/security/` | Actual demo behaviour (local processing, no submission, no microphone, storage keys, read-aloud), masking limits with real outputs, what is *not* claimed, and — separately — production requirements |
| `/{en,ar}/about/` | Why IYC built it, the fictional company, principles, what Quirell is not, contact via <https://iyc.global/> (no form) |
| `/{en,ar}/demo/` | The interactive sandbox (chat, sources, trace, refusal, workflow preview, copy/review, knowledge map, library, optional read-aloud) |

**Old links keep working.** The demo used to live at `/{locale}/`. `/{locale}/#assistant`, `#workflow`,
`#method`, `#library`, `#kb-03-2` and `?q=…` are forwarded to `/{locale}/demo/` (with the same hash/query)
before the home page paints; `#business` goes to the use-cases page. Display preferences and the locale
choice use the same storage keys as before.

## What the sandbox does

- **Assistant** — ask in English or Arabic. Answers are sentences **quoted verbatim** from the best
  matching passage, each with a citation that opens the exact passage in the library. If the library
  doesn't cover the question well enough, it **declines** and lists the topics it can help with.
  Suggested questions, a "try one it can't answer" prompt, conversation reset, and a retrieval
  trace (coverage vs. threshold, BM25 scores) are included. The console carries a visible
  "Simulated · not a live model" label.
- **Workflow simulation** — paste a customer inquiry; it is classified (queue, priority, confidence),
  e-mails and long digit sequences are masked (regex only — not anonymisation), a policy passage is
  attached as grounding, and a **ticket preview** with a draft reply is produced for human review.
  "Preview — not created, not sent"; "copy as JSON" and "mark reviewed (this page only)" are the only actions.
- **Knowledge map** — a calm SVG/CSS orrery of the 10 documents; cited documents light up. Select a
  document to ask about it; drag sideways to turn it (vertical scrolling is untouched).
- **Library** — the full synthetic knowledge base in either language, with deep links (`/en/demo/#kb-03-2`).
- Optional **read-aloud** via the browser's own speech synthesis — off by default, only on click, prefers
  an on-device voice when the browser reports one, with a notice when no voice exists for the language.
  Voice availability depends on the device. No microphone access.

Informational pages are static HTML. Their previews (answers, refusals, ticket outcomes, masking examples,
thresholds, counts) are produced by calling the real engine **at build time**, so no engine code is shipped
to those pages; only the demo route loads it.

## Requirements

- Node.js ≥ 20.9 (developed with Node 22.23)
- pnpm 10 (`packageManager: pnpm@10.28.0`; `corepack enable` will provide it)
- For tests and asset generation: Playwright's Chromium (`@playwright/test@1.63.0` is pinned;
  run `pnpm exec playwright install chromium` if your machine doesn't have it)

## One-step setup scripts

`scripts/project.sh` (macOS / Linux / Git Bash) and `scripts/project.ps1` (Windows PowerShell) clone or
update the repository, install, lint, typecheck, build, test and preview. They work inside the checkout
or as a standalone copy (then they clone into `./iyc-demo-ai-experience` first).

```bash
bash project.sh                 # clone (or update) + install + check + build + test
```

```bash
scripts/project.sh preview      # serve the build on http://127.0.0.1:4178
```

```bash
scripts/project.sh update build preview
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\project.ps1 update build preview
```

Commands: `clone`, `update`, `install`, `check`, `build`, `test`, `preview`, `dev`, `shots`, `clean`, `all`
(default). Settings via environment: `BRANCH`, `REPO_URL`, `DIR`, `PORT`, `HOST`, and `WITH_DEPS=1` (Linux:
also install Chromium's system libraries). `update` refuses to run over uncommitted changes and only
fast-forwards. Cloning uses SSH by default (`git@github.com:i-chehab/iyc-demo-ai-experience.git`), so the machine
needs an SSH key added to GitHub; for HTTPS set
`REPO_URL=https://github.com/i-chehab/iyc-demo-ai-experience.git`.

## Commands

```bash
pnpm install --frozen-lockfile
```

```bash
pnpm dev          # development server on http://localhost:4178
```

```bash
pnpm build        # static export to ./out
```

```bash
pnpm start        # serve ./out on http://127.0.0.1:4178 (zero-dependency Node server)
```

```bash
pnpm lint && pnpm typecheck
```

```bash
pnpm test         # unit + desktop + mobile + no-WebGL suites (needs `pnpm build` first)
```

```bash
pnpm test:unit    # retrieval / triage / knowledge-base unit tests only
```

```bash
pnpm shots        # regenerate docs/screenshots/commercial-v2 (needs `pnpm build`; the test server starts automatically)
```

```bash
pnpm shots:v1     # regenerate the original docs/screenshots set (overwrites the v1 evidence; not normally needed)
```

```bash
pnpm captures     # re-capture the product-page UI images (needs a built site served on :4178, ImageMagick with WebP); rebuild afterwards
```

```bash
pnpm assets       # regenerate social previews and icons in ./public
```

```bash
pnpm measure      # report HTML / initial JS / CSS per route, plus image sizes, from ./out
```

`pnpm start` binds to `127.0.0.1`. To expose it in a container or cloud preview use
`node scripts/serve.mjs --host 0.0.0.0 --port 4178`. Set `PORT` to change the test/server port.

The `dev` and `build` scripts set `NEXT_TELEMETRY_DISABLED=1` (POSIX shell syntax). On Windows, run
`npx next build` with that variable set in your shell instead.

### Canonical / social URLs

Metadata uses `NEXT_PUBLIC_SITE_URL` (default `http://localhost:4178`) as the base for canonical,
`hreflang` and Open Graph URLs. Set it at build time for a real host:

```bash
NEXT_PUBLIC_SITE_URL=https://demo.example.com pnpm build
```

Every page has its own localized title, description, canonical URL, `hreflang` alternates and Open Graph
URL. Pages stay marked `noindex, nofollow` until the owner approves publication.

## Deployment (not performed)

`./out` is a plain static site. Any static host works; it needs no server functions. Nothing has been
deployed. The inquiry CTA links to <https://iyc.global/>.

## Project structure

```
app/                      Next.js App Router: /(root) language chooser, /[locale] pages, global 404, CSS, fonts
app/[locale]/page.tsx     home (+ legacy-link forwarding)
app/[locale]/{product,use-cases,docs,security,about,demo}/page.tsx
src/content/              kb.ts (synthetic bilingual knowledge base), copy.ts (demo UI copy, samples)
src/content/site/         EN/AR copy for the informational pages (server-only), captures.json (image sizes)
src/lib/                  text.ts (normalisation, stemming, synonyms), retrieval.ts (BM25 + refusal gate),
                          triage.ts (classification + ticket preview), stores.ts, speech.ts,
                          routes.ts, meta.ts (per-page metadata), locale-memory.ts
src/components/           Orrery, Assistant, Workflow, Library (demo, client); Sections/Shell (site chrome)
src/components/site/      build-time previews, static SVG knowledge map, flow diagram, capture figure
public/captures/          real UI captures of the demo used on the product page (WebP)
scripts/                  serve.mjs, generate-assets.mjs, capture-ui.mjs, measure.mjs, project.sh/.ps1
tests/unit/               retrieval & triage tests (run by Playwright's runner, no browser)
tests/e2e/                browser tests (desktop, mobile, no-WebGL); site.spec.ts covers the multi-page site
docs/                     DESIGN.md, REPORT.md, screenshots/ (v1) and screenshots/commercial-v2/
```

See [docs/DESIGN.md](docs/DESIGN.md) for design decisions, [docs/REPORT.md](docs/REPORT.md) for
verification results and measurements, and [ASSET_LICENSES.md](ASSET_LICENSES.md) for fonts and assets.
