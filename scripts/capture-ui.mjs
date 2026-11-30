#!/usr/bin/env node
// Captures real UI states of the built demo for the Product page:
// public/captures/{en,ar}-{answer,trace,refusal,ticket}.webp (+ a size manifest
// in src/content/site/captures.json). Needs a production build served on
// PORT (default 4178): `pnpm build && pnpm start`, then `pnpm captures`, then
// rebuild so the pages pick up the manifest. Requires ImageMagick (`convert`)
// with WebP support. Everything captured is the fictional demo content.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PORT = Number(process.env.PORT ?? 4178);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = join(process.cwd(), "public", "captures");
const TMP = join(process.cwd(), ".captures-tmp");
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });

const Q = {
  en: { answer: "How long is the warranty on chairs?", refusal: "What is your CEO's phone number?", sample: 0 },
  ar: { answer: "ما مدة الضمان على الكراسي؟", refusal: "ما رقم هاتف المدير التنفيذي؟", sample: 5 },
};

const manifest = {};
const browser = await chromium.launch();
for (const locale of ["en", "ar"]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/${locale}/demo/`);
  await page.evaluate(() => document.fonts.ready);
  // Sticky header/sub-nav would overlap element screenshots.
  await page.addStyleTag({ content: ".site-header,.demo-subnav{position:static!important}" });
  const ask = async (q) => {
    await page.locator("#question").fill(q);
    await page.locator("#question").press("Enter");
    await page.locator(".log .msg-bot").last().waitFor();
    await page.waitForTimeout(150);
  };
  const shot = async (id, locator) => {
    const png = join(TMP, `${locale}-${id}.png`);
    await locator.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await locator.screenshot({ path: png, animations: "disabled" });
    const file = `${locale}-${id}.webp`;
    // Downscale to 1200 px wide (2× for a ~600 px slot) and encode as WebP.
    execFileSync("convert", [png, "-resize", "1200x>", "-quality", "82", "-define", "webp:method=6", join(OUT, file)]);
    const dims = execFileSync("identify", ["-format", "%w %h", join(OUT, file)]).toString().trim().split(" ").map(Number);
    manifest[`${locale}-${id}`] = { file, width: dims[0], height: dims[1] };
    console.log(file, dims.join("×"), (statSync(join(OUT, file)).size / 1024).toFixed(1) + " KB");
  };

  await ask(Q[locale].answer);
  await shot("answer", page.locator(".assistant-grid"));
  await shot("trace", page.locator(".trace"));
  await ask(Q[locale].refusal);
  await shot("refusal", page.locator(".console"));
  await page.locator(".sample").nth(Q[locale].sample).click();
  await page.locator(".row-actions .btn-ink").click();
  await page.locator('.ticket[data-ready="true"]').waitFor();
  await shot("ticket", page.locator(".ticket"));
  await ctx.close();
}
await browser.close();
rmSync(TMP, { recursive: true, force: true });
writeFileSync(join(process.cwd(), "src", "content", "site", "captures.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("manifest written: src/content/site/captures.json");
