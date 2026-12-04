#!/usr/bin/env node
/**
 * Generates the raster assets in /public from code (no image services, no downloads):
 *   og-en.png, og-ar.png   1200×630 social previews
 *   icon-192.png, icon-512.png, apple-icon.png (180×180)
 *
 * Rendering: headless Chromium via Playwright, using the same self-hosted
 * @fontsource font files as the site. Deterministic input; run with
 *   pnpm assets
 * If Playwright's Chromium is elsewhere, set CHROMIUM_PATH.
 */
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const require = createRequire(import.meta.url);

/** Fonts are inlined as data URIs (file:// URLs are blocked in setContent pages). */
function fontFile(pkg, file) {
  const dir = dirname(require.resolve(`${pkg}/package.json`));
  return `data:font/woff2;base64,${readFileSync(join(dir, "files", file)).toString("base64")}`;
}

const FONTS = `
@font-face{font-family:"Instrument Serif";src:url(${fontFile("@fontsource/instrument-serif", "instrument-serif-latin-400-normal.woff2")}) format("woff2");}
@font-face{font-family:"Plex";font-weight:400;src:url(${fontFile("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff2")}) format("woff2");}
@font-face{font-family:"Plex";font-weight:500;src:url(${fontFile("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-500-normal.woff2")}) format("woff2");}
@font-face{font-family:"Plex Arabic";font-weight:400;src:url(${fontFile("@fontsource/ibm-plex-sans-arabic", "ibm-plex-sans-arabic-arabic-400-normal.woff2")}) format("woff2");}
@font-face{font-family:"Naskh";font-weight:600;src:url(${fontFile("@fontsource/noto-naskh-arabic", "noto-naskh-arabic-arabic-600-normal.woff2")}) format("woff2");}
@font-face{font-family:"Mono";src:url(${fontFile("@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-400-normal.woff2")}) format("woff2");}
`;

/** Procedural orrery drawing shared by the OG images. */
function orrerySvg(labels, cited, rtl) {
  const rings = [0.19, 0.32, 0.45];
  const layout = [[0, 1], [2, 3, 4, 5], [6, 7, 8, 9]];
  const starts = [90, 45, 0];
  let nodes = "";
  layout.forEach((idxs, ri) => {
    idxs.forEach((li, k) => {
      const deg = starts[ri] + (k / idxs.length) * 360;
      const a = (deg * Math.PI) / 180;
      const r = rings[ri] * 100;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      const on = cited.includes(li);
      if (on) nodes += `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#E2AE5A" stroke-width="0.5"/>`;
      nodes += `<circle cx="${x}" cy="${y}" r="${on ? 1.7 : 1.3}" fill="${on ? "#E2AE5A" : "#FBF9F4"}" stroke="${on ? "#84561C" : "#393D46"}" stroke-width="0.35"/>`;
      nodes += `<text x="${rtl ? x - 2.6 : x + 2.6}" y="${y + 1}" class="lbl">${labels[li]}</text>`;
    });
  });
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r1 = i % 6 === 0 ? 46.2 : 47.3;
    return `<line x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * 48.5}" y2="${Math.sin(a) * 48.5}" stroke="rgba(23,25,30,.26)" stroke-width="0.2"/>`;
  }).join("");
  return `<svg viewBox="-62 -55 124 110" width="560" height="497">
    <defs><radialGradient id="g" r="1" cx="0" cy="0" gradientUnits="userSpaceOnUse" gradientTransform="scale(17)">
      <stop offset="0" stop-color="#F6D9A0"/><stop offset=".45" stop-color="#E2AE5A" stop-opacity=".55"/><stop offset="1" stop-color="#E2AE5A" stop-opacity="0"/></radialGradient>
      <radialGradient id="c" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#FBE6BD"/><stop offset=".62" stop-color="#E2AE5A"/><stop offset="1" stop-color="#C98F3A"/></radialGradient></defs>
    <circle r="49.5" fill="#FBF9F4" stroke="rgba(23,25,30,.13)" stroke-width="0.3"/>
    <circle r="17" fill="url(#g)"/>
    ${rings.map((r, i) => `<circle r="${r * 100}" fill="none" stroke="rgba(23,25,30,.26)" stroke-width="0.25" ${i === 1 ? 'stroke-dasharray="0.6 1.2"' : ""}/>`).join("")}
    <circle r="48.5" fill="none" stroke="rgba(23,25,30,.13)" stroke-width="0.2"/>${ticks}
    ${nodes}
    <circle r="7.5" fill="url(#c)"/>
  </svg>`;
}

function ogHtml(lang) {
  const ar = lang === "ar";
  const labels = ar
    ? ["الدعم", "عن Quirell", "التوصيل", "الإرجاع", "الضمان", "الفواتير", "المشاريع", "العناية", "المواد", "التصميم"]
    : ["SUPPORT", "ABOUT", "DELIVERY", "RETURNS", "WARRANTY", "BILLING", "PROJECTS", "CARE", "MATERIALS", "DESIGN"];
  const t = ar
    ? {
        kicker: "عرض مفاهيمي من IYC",
        title: "إجابات تُظهر مصادرها.",
        sub: "Quirell — مساعد معرفي ثنائي اللغة لشركة خيالية. يقتبس من مستنداته فقط، ويصرّح حين لا يعرف.",
        foot: "شركة خيالية · استرجاع محلي مُحاكى · ليس نموذج ذكاء اصطناعي حيًّا",
      }
    : {
        kicker: "IYC CONCEPT DEMO",
        title: "Answers that show their sources.",
        sub: "Quirell — a bilingual knowledge assistant for a fictional company. It quotes only its documents and says when it doesn’t know.",
        foot: "Fictional company · simulated local retrieval · not a live AI model",
      };
  return `<!doctype html><html lang="${lang}" dir="${ar ? "rtl" : "ltr"}"><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;background:#F4F0E8;color:#17191E;font-family:${ar ? '"Plex Arabic","Plex"' : '"Plex"'},sans-serif;display:grid;grid-template-columns:1fr 560px;align-items:center;padding:0 56px;gap:24px;overflow:hidden;position:relative}
  .k{font-family:${ar ? '"Plex Arabic","Plex"' : '"Mono"'};font-size:${ar ? 22 : 17}px;letter-spacing:${ar ? 0 : ".1em"};color:#84561C;border:1.5px solid rgba(132,86,28,.5);display:inline-block;padding:4px 14px;border-radius:999px}
  h1{font-family:${ar ? '"Naskh"' : '"Instrument Serif"'};font-weight:${ar ? 600 : 400};font-size:${ar ? 70 : 88}px;line-height:${ar ? 1.35 : 0.98};letter-spacing:${ar ? 0 : "-.02em"};margin-top:26px}
  p.s{font-size:${ar ? 25 : 24}px;line-height:1.5;color:#393D46;margin-top:24px;max-width:560px}
  .f{position:absolute;bottom:30px;${ar ? "right" : "left"}:56px;font-family:${ar ? '"Plex Arabic","Plex"' : '"Mono"'};font-size:${ar ? 18 : 15}px;color:#5B5F6A;letter-spacing:${ar ? 0 : ".04em"}}
  .lbl{font-family:${ar ? '"Plex Arabic","Plex"' : '"Mono"'};font-size:${ar ? 3.1 : 2.4}px;fill:#17191E;letter-spacing:${ar ? 0 : ".08px"}}
  .bar{position:absolute;top:0;left:0;right:0;height:8px;background:#121519}
  </style></head><body><div class="bar"></div><div><span class="k">${t.kicker}</span><h1>${t.title}</h1><p class="s">${t.sub}</p></div>
  <div>${orrerySvg(labels, [2, 0], ar)}</div><div class="f">${t.foot}</div></body></html>`;
}

const ICON_SVG = readFileSync(join(PUBLIC, "favicon.svg"), "utf8");
const iconHtml = (size) =>
  `<!doctype html><html><head><style>*{margin:0}body{width:${size}px;height:${size}px;background:transparent}svg{width:${size}px;height:${size}px;display:block}</style></head><body>${ICON_SVG}</body></html>`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const lang of ["en", "ar"]) {
    await page.setContent(ogHtml(lang), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(PUBLIC, `og-${lang}.png`) });
    console.log(`wrote public/og-${lang}.png`);
  }
  for (const [name, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-icon.png", 180]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(iconHtml(size));
    await page.screenshot({ path: join(PUBLIC, name), omitBackground: name !== "apple-icon.png" });
    console.log(`wrote public/${name}`);
  }
} finally {
  await browser.close();
}
