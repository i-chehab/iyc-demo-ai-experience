# Orrery — AI knowledge assistant (IYC concept demo)

A standalone, bilingual (English / Arabic) showcase of a **grounded business knowledge assistant** for
a fictional workspace company, **Calder & Sand**. Commercial audience: businesses evaluating AI
assistants and workflow automation.

> **Disclosure.** This is an IYC concept demo. The company, its documents and all sample data are
> fictional. The "AI" is a **simulated, local keyword-retrieval engine (BM25)** running in the browser —
> **not a live language model**. No API keys, no external calls, no real integrations. Nothing typed into
> the page leaves the browser, and no ticket is ever created or sent.

## What it does

- **Assistant** — ask in English or Arabic. Answers are sentences **quoted verbatim** from the best
  matching passage, each with a citation that opens the exact passage in the library. If the library
  doesn't cover the question well enough, it **declines** and lists the topics it can help with.
  Suggested questions, a "try one it can't answer" prompt, conversation reset, and a retrieval
  trace (coverage vs. threshold, BM25 scores) are included.
- **Workflow simulation** — paste a customer inquiry; it is classified (queue, priority, confidence),
  personal details are masked, a policy passage is attached as grounding, and a **ticket preview**
  with a draft reply is produced for human review. A clear "Preview — not created, not sent" stamp;
  "copy as JSON" and "mark reviewed (this page only)" are the only actions.
- **Knowledge map** — a calm SVG/CSS orrery of the 10 documents; cited documents light up. Select a
  document to ask about it; drag sideways to turn it (vertical scrolling is untouched).
- **Library** — the full synthetic knowledge base in either language, with deep links (`/en/#kb-03-2`).
- Optional **read-aloud** via the browser's own speech synthesis — off by default, only on click,
  with a fallback message when unsupported or no voice exists for the language. No microphone access.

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
pnpm shots        # regenerate docs/screenshots (needs `pnpm build`)
```

```bash
pnpm assets       # regenerate social previews and icons in ./public
```

```bash
pnpm measure      # report bundle sizes of ./out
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

Pages are marked `noindex` because this is a concept demo.

## Deployment (not performed)

`./out` is a plain static site. Any static host works; it needs no server functions. Nothing has been
deployed. The inquiry CTA links to <https://iyc.global/>.

## Project structure

```
app/                  Next.js App Router: /(root) language chooser, /[locale] page, global 404, CSS, fonts
src/content/          kb.ts (synthetic bilingual knowledge base), copy.ts (EN/AR UI copy, samples)
src/lib/              text.ts (normalisation, stemming, synonyms), retrieval.ts (BM25 + refusal gate),
                      triage.ts (classification + ticket preview), stores.ts, speech.ts
src/components/       Orrery, Assistant, Workflow, Library, page sections
scripts/              serve.mjs, generate-assets.mjs, measure.mjs
tests/unit/           retrieval & triage tests (run by Playwright's runner, no browser)
tests/e2e/            browser tests (desktop, mobile, no-WebGL)
docs/                 DESIGN.md, REPORT.md, screenshots/
```

See [docs/DESIGN.md](docs/DESIGN.md) for design decisions, [docs/REPORT.md](docs/REPORT.md) for
verification results and measurements, and [ASSET_LICENSES.md](ASSET_LICENSES.md) for fonts and assets.
