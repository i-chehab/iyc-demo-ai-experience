# Asset licences

Everything shipped by this demo is either original work created for this repository or open-source
software/fonts used under the licences below. No stock imagery, commercial templates, image-generation
services or downloaded 3D models are used.

## Fonts (self-hosted from npm, no font CDN)

All fonts are installed as pinned `@fontsource/*` npm packages and bundled into the static export. The
licence and copyright lines below were read from each package's `LICENSE` / `package.json` in
`node_modules` at version 5.3.0. Verbatim copies of those `LICENSE` files ship with the site in
`public/licenses/`.

| Family | npm package | Licence | Copyright (from package LICENSE) | Used for |
| --- | --- | --- | --- | --- |
| Instrument Serif | `@fontsource/instrument-serif@5.3.0` | SIL OFL 1.1 | © 2022 The Instrument Serif Project Authors | English display headings |
| IBM Plex Sans | `@fontsource/ibm-plex-sans@5.3.0` | SIL OFL 1.1 | © 2019 IBM Corp. | English body text |
| IBM Plex Sans Arabic | `@fontsource/ibm-plex-sans-arabic@5.3.0` | SIL OFL 1.1 | © 2019 IBM Corp. | Arabic body text |
| IBM Plex Mono | `@fontsource/ibm-plex-mono@5.3.0` | SIL OFL 1.1 | © 2017 IBM Corp. | Labels, IDs, scores |
| Noto Naskh Arabic | `@fontsource/noto-naskh-arabic@5.3.0` | SIL OFL 1.1 | © 2022 The Noto Project Authors | Arabic display headings |

The SIL Open Font License 1.1 permits commercial use, embedding and redistribution with the software;
the fonts may not be sold on their own. Full text: <https://openfontlicense.org>. The licence files
ship inside each package (`node_modules/@fontsource/<family>/LICENSE`).

## Generated images (original, procedural)

| File | How it is made | Licence |
| --- | --- | --- |
| `public/favicon.svg` | Hand-written SVG (orbit mark) | Original work for this demo |
| `public/og-en.png`, `public/og-ar.png` (1200×630) | `scripts/generate-assets.mjs`: an HTML/SVG template with a procedurally drawn orrery, rendered by headless Chromium (Playwright) using the fonts above | Original work for this demo |
| `public/icon-192.png`, `public/icon-512.png`, `public/apple-icon.png` | Same script; rasterises `favicon.svg` | Original work for this demo |
| `docs/screenshots/*.png` (v1) | `pnpm shots:v1` (Playwright screenshots of the original single-page site, 2026-11-29) | Original work for this demo |
| `docs/screenshots/commercial-v2/*.png` | `pnpm shots` (Playwright screenshots of the multi-page site, 2026-11-30) | Original work for this demo |
| `public/captures/{en,ar}-{answer,trace,refusal,ticket}.webp` | `pnpm captures` (`scripts/capture-ui.mjs`): Playwright element screenshots of this repository's own demo, showing only fictional Calder & Sand content, downscaled and encoded to WebP with the locally installed ImageMagick (`convert`, libwebp 1.3.2). Added 2026-11-30 | Original work for this demo; no third-party content |

Regenerate the images with:

```bash
pnpm assets
```

The images are computer-rendered graphics. None of them is presented as photography.

## Commercial site additions (v2, 2026-11-30)

No new dependencies, fonts, stock images, icons, illustrations, downloads or generated imagery were added.

- **Static knowledge map, flow diagram, labels and tables** on the informational pages are drawn at build time
  with inline SVG/HTML/CSS from the knowledge base in `src/components/site/Diagrams.tsx` (original work).
- **Product previews** (answers, refusals, ticket outcomes, masking examples) are HTML produced by running this
  repository's own engine at build time (`src/components/site/Previews.tsx`) — not images.
- **UI captures** are listed in the table above.
- Sample contact details are fictional and use reserved ranges: `example.com` (reserved for documentation by
  RFC 2606) and `020 7946 0xxx` (a UK number range Ofcom sets aside for drama). Names such as "Dana Reyes" are
  invented.

## In-page graphics

The knowledge map ("orrery"), brand mark, bars and meters are drawn at runtime with inline SVG, HTML
and CSS in `src/components/`. There is no WebGL, no 3D model file and no texture.

## 3D / Blender

Blender was **not available** in the build environment, and the design did not need 3D. No Blender
renders or GLB models exist in this repository.

## Content

The company "Calder & Sand", the assistant names "Orrery" / «مدار», every knowledge-base document,
sample inquiry and order number are fictional and were written for this demo (`src/content/`).

## Software dependencies (not assets, listed for completeness)

`next@16.4.6`, `react@19.3.1` and `react-dom@19.3.1` are MIT-licensed (read from their `package.json`).
Dev tooling (TypeScript, ESLint, Playwright) is used at build/test time only and is not shipped.
