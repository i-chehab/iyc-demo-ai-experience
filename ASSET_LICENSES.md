# Asset licences

Everything shipped by this demo is either original work created for this repository or open-source
software/fonts used under the licences below. No stock imagery, commercial templates, image-generation
services or downloaded 3D models are used.

## Fonts (self-hosted from npm, no font CDN)

All fonts are installed as pinned `@fontsource/*` npm packages and bundled into the static export. The
licence and copyright lines below were read from each package's `LICENSE` / `package.json` in
`node_modules` at version 5.3.0.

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
| `docs/screenshots/*.png` | `pnpm shots` (Playwright screenshots of the built site) | Original work for this demo |

Regenerate the images with:

```bash
pnpm assets
```

The images are computer-rendered graphics. None of them is presented as photography.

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
