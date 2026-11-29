#!/usr/bin/env node
// Minimal static file server for the production export in ./out.
// Usage: node scripts/serve.mjs [--port 4178] [--host 127.0.0.1]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const PORT = Number(arg("port", process.env.PORT ?? 4178));
const HOST = arg("host", process.env.HOST ?? "127.0.0.1");
const ROOT = resolve(process.cwd(), "out");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".webmanifest": "application/manifest+json",
};

async function tryFile(p) {
  try {
    const s = await stat(p);
    if (s.isFile()) return p;
    if (s.isDirectory()) {
      const idx = join(p, "index.html");
      const s2 = await stat(idx).catch(() => null);
      if (s2?.isFile()) return idx;
    }
  } catch {}
  return null;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    const rel = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, "");
    const target = resolve(ROOT, rel);
    if (!target.startsWith(ROOT)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    // Directory without trailing slash → redirect (matches trailingSlash: true)
    if (!url.pathname.endsWith("/") && !extname(url.pathname)) {
      const s = await stat(target).catch(() => null);
      if (s?.isDirectory()) {
        res.writeHead(308, { Location: url.pathname + "/" + url.search }).end();
        return;
      }
    }
    let file = await tryFile(target);
    let status = 200;
    if (!file) {
      file = await tryFile(join(ROOT, "404.html"));
      status = 404;
    }
    if (!file) {
      res.writeHead(404).end("Not found");
      return;
    }
    const body = await readFile(file);
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const cache = file.includes(`${join("_next", "static")}`) ? "public, max-age=31536000, immutable" : "no-cache";
    res.writeHead(status, {
      "Content-Type": type,
      "Cache-Control": cache,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch (err) {
    res.writeHead(500).end("Server error");
    console.error(err);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Serving ./out at http://${HOST}:${PORT}/`);
});
