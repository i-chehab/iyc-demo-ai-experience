#!/usr/bin/env node
// Measures the production export in ./out: initial JS/CSS referenced by each
// locale's HTML (raw, gzip -9, brotli), total static JS, fonts and public assets.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { brotliCompressSync, gzipSync, constants } from "node:zlib";

const OUT = join(process.cwd(), "out");
const kb = (n) => (n / 1024).toFixed(1) + " KB";
const sizes = (buf) => ({
  raw: buf.length,
  gz: gzipSync(buf, { level: 9 }).length,
  br: brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
});
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

const ROUTES = ["", "product/", "use-cases/", "docs/", "security/", "about/", "demo/"];
for (const locale of ["en", "ar"]) for (const route of ROUTES) {
  const html = readFileSync(join(OUT, locale, route, "index.html"));
  const text = html.toString();
  const js = [...new Set([...text.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]))];
  const css = [...new Set([...text.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((m) => m[1]))];
  const sum = (files) =>
    files.reduce(
      (acc, f) => {
        const s = sizes(readFileSync(join(OUT, decodeURIComponent(f))));
        return { raw: acc.raw + s.raw, gz: acc.gz + s.gz, br: acc.br + s.br };
      },
      { raw: 0, gz: 0, br: 0 },
    );
  const j = sum(js);
  const c = sum(css);
  const h = sizes(html);
  console.log(`/${locale}/${route}  HTML ${kb(h.raw)} (gz ${kb(h.gz)})`);
  console.log(`  initial JS: ${js.length} files, ${kb(j.raw)} raw, ${kb(j.gz)} gzip, ${kb(j.br)} brotli`);
  console.log(`  CSS:        ${css.length} files, ${kb(c.raw)} raw, ${kb(c.gz)} gzip`);
}
const allJs = walk(join(OUT, "_next")).filter((f) => f.endsWith(".js"));
const tot = allJs.reduce((a, f) => a + statSync(f).size, 0);
console.log(`all static JS: ${allJs.length} files, ${kb(tot)} raw`);
const fonts = walk(join(OUT, "_next")).filter((f) => /\.woff2?$/.test(f));
console.log(`font files emitted: ${fonts.length}, ${kb(fonts.reduce((a, f) => a + statSync(f).size, 0))} total (browsers fetch only the unicode-range subsets used)`);
for (const f of ["og-en.png", "og-ar.png", "icon-192.png", "icon-512.png", "apple-icon.png", "favicon.svg", ...readdirSync(join(OUT, "captures")).map((c) => `captures/${c}`)]) {
  console.log(`public/${f}: ${kb(statSync(join(OUT, f)).size)}`);
}
