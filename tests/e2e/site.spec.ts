/**
 * Multi-page site: routes, navigation, EN/AR switching, legacy deep links,
 * build-time previews, lazy engine loading, no-JS rendering, layout and
 * accessibility basics, assets and privacy.
 */
import { expect, lastBot, test } from "./helpers";
import { KB, PASSAGES, findPassage } from "@/content/kb";

const LOCALES = ["en", "ar"] as const;
const PAGES = ["", "product/", "use-cases/", "docs/", "security/", "about/", "demo/"];
const INFO = PAGES.filter((p) => p !== "demo/");
const url = (l: string, p: string) => `/${l}/${p}`;

test("every route renders with lang/dir, one h1, distinct title and description, canonical, hreflang and noindex", async ({ page, errors }) => {
  void errors;
  test.setTimeout(60_000);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const l of LOCALES) {
    for (const p of PAGES) {
      const res = await page.goto(url(l, p));
      expect(res?.status(), url(l, p)).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", l);
      await expect(page.locator("html")).toHaveAttribute("dir", l === "ar" ? "rtl" : "ltr");
      await expect(page.locator("h1")).toHaveCount(1);
      const title = await page.title();
      const desc = (await page.locator('meta[name="description"]').getAttribute("content"))!;
      titles.add(title);
      descriptions.add(desc);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${l}/${p.replace("/", "\\/")}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", new RegExp(`/en/${p.replace("/", "\\/")}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute("href", new RegExp(`/ar/${p.replace("/", "\\/")}$`));
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", new RegExp(`/${l}/${p.replace("/", "\\/")}$`));
      // Bilingual concept disclosure on every page, both languages.
      const disc = page.locator("aside.disclosure");
      await expect(disc.locator('p[lang="en"]')).toContainText("IYC self-initiated concept");
      await expect(disc.locator('p[lang="ar"]')).toContainText("مفهوم بمبادرة ذاتية من IYC");
      await expect(disc.locator('p[lang="en"]')).toBeVisible();
      await expect(disc.locator('p[lang="ar"]')).toBeVisible();
      // Skip link target exists.
      const skip = (await page.locator(".skip-link").getAttribute("href"))!;
      await expect(page.locator(skip)).toHaveCount(1);
    }
  }
  expect(titles.size).toBe(LOCALES.length * PAGES.length);
  expect(descriptions.size).toBe(LOCALES.length * PAGES.length);
});

test("header navigation reaches every page and marks the current one", async ({ page, isMobile, errors }) => {
  void errors;
  test.skip(!!isMobile, "desktop navigation; the mobile menu is covered separately");
  const names = { product: "Product", "use-cases": "Use cases", docs: "How it works", security: "Security & privacy", about: "About" };
  await page.goto("/en/");
  for (const [slug, name] of Object.entries(names)) {
    await page.locator(".main-nav").getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/en/${slug}/$`));
    await expect(page.locator(".main-nav a[aria-current=page]")).toHaveText(name);
  }
  await page.getByRole("link", { name: "Open the demo" }).click();
  await expect(page).toHaveURL(/\/en\/demo\/$/);
  await expect(page.locator("#question")).toBeVisible();
  await page.getByRole("link", { name: /Quirell — / }).click();
  await expect(page).toHaveURL(/\/en\/$/);
});

test("mobile menu (native disclosure) opens and navigates", async ({ page, isMobile, errors }) => {
  void errors;
  test.skip(!isMobile, "mobile only");
  await page.goto("/ar/");
  await expect(page.locator(".main-nav")).toBeHidden();
  await page.locator(".nav-menu summary").click();
  const panel = page.locator(".nav-menu-panel");
  await expect(panel).toBeVisible();
  await panel.getByRole("link", { name: "آلية العمل" }).click();
  await expect(page).toHaveURL(/\/ar\/docs\/$/);
  await page.locator(".nav-menu summary").click();
  await expect(page.locator(".nav-menu-panel a[aria-current=page]")).toHaveText("آلية العمل");
});

test("language switch keeps the page and section in both directions", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/docs/#faq");
  await page.getByRole("link", { name: "اقرأ هذه الصفحة بالعربية" }).click();
  await expect(page).toHaveURL(/\/ar\/docs\/#faq$/);
  await expect(page.locator("h1")).toContainText("كيف يعمل");
  await page.getByRole("link", { name: "Read this page in English" }).click();
  await expect(page).toHaveURL(/\/en\/docs\/#faq$/);
  await page.goto("/ar/security/");
  await page.getByRole("link", { name: "Read this page in English" }).click();
  await expect(page).toHaveURL(/\/en\/security\/$/);
  expect(await page.evaluate(() => localStorage.getItem("quirell:locale"))).toBe("en");
});

test.describe("legacy deep links from the single-page version are forwarded", () => {
  for (const [from, to] of [
    ["/en/#assistant", /\/en\/demo\/#assistant$/],
    ["/ar/#workflow", /\/ar\/demo\/#workflow$/],
    ["/en/#method", /\/en\/demo\/#method$/],
    ["/en/#library", /\/en\/demo\/#library$/],
    ["/en/#business", /\/en\/use-cases\/$/],
  ] as const) {
    test(`${from}`, async ({ page, errors }) => {
      void errors;
      await page.goto(from);
      await expect(page).toHaveURL(to);
    });
  }
  test("/en/#kb-06-3 opens the passage in the demo library", async ({ page, errors }) => {
    void errors;
    await page.goto("/en/#kb-06-3");
    await expect(page).toHaveURL(/\/en\/demo\/#kb-06-3$/);
    await expect(page.locator("#kb-06-3")).toBeVisible();
  });
  test("/ar/?q= asks once in the demo", async ({ page, errors }) => {
    void errors;
    await page.goto("/ar/?q=" + encodeURIComponent("هل الاستشارات التصميمية مجانية؟"));
    await expect(lastBot(page)).toHaveAttribute("data-kind", "answer");
    await expect(page).toHaveURL(/\/ar\/demo\/$/);
  });
});

test("informational pages do not load the retrieval engine or knowledge base; the demo does", async ({ page, errors }) => {
  void errors;
  test.setTimeout(60_000);
  // Strings that only exist in the engine/knowledge-base modules.
  const MARKERS = ["Seating frames and mechanisms carry", "COVERAGE_THRESHOLD", "quirell:chat"];
  const marker = /Seating frames and mechanisms carry|reschedule:2\.5|§urgent|"§"/;
  const scan = async (path: string) => {
    const bodies: string[] = [];
    const pending: Promise<void>[] = [];
    const onResp = (r: import("@playwright/test").Response) => {
      if (r.url().endsWith(".js")) pending.push(r.text().then((t) => void bodies.push(t)).catch(() => {}));
    };
    page.on("response", onResp);
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await Promise.all(pending);
    page.off("response", onResp);
    return bodies.some((b) => marker.test(b) || MARKERS.some((m) => b.includes(m)));
  };
  for (const l of LOCALES) for (const p of INFO) expect(await scan(url(l, p)), `${url(l, p)} loads engine code`).toBe(false);
  expect(await scan("/en/demo/")).toBe(true);
});

test("build-time previews quote the cited passage verbatim (home, use cases, docs)", async ({ page, errors }) => {
  void errors;
  for (const l of LOCALES) {
    for (const p of ["", "use-cases/", "docs/"]) {
      await page.goto(url(l, p));
      const items = await page.$$eval("[data-passage]", (els) =>
        els
          .filter((e) => e.getAttribute("data-passage"))
          .map((e) => ({
            id: e.getAttribute("data-passage")!,
            quotes: Array.from(e.querySelectorAll(".pc-seg, .qlog-quote")).map((q) => q.textContent!.trim()),
            lang: (e.querySelector("[lang]:is(.msg-body,.qlog-quote)") as HTMLElement | null)?.lang ?? "",
          })),
      );
      expect(items.length, `${url(l, p)} has grounded previews`).toBeGreaterThan(0);
      for (const it of items) {
        const hit = findPassage(it.id)!;
        expect(hit, it.id).toBeTruthy();
        const lang = (it.lang || l) as "en" | "ar";
        for (const q of it.quotes) {
          // A quote may join up to two sentences; each must be in the passage.
          for (const part of q.split(/(?<=[.؟?])\s+/)) expect(hit.passage.text[lang]).toContain(part.trim());
        }
      }
    }
  }
});

test("a use-case question opens the demo and cites the same passage", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/use-cases/");
  const first = page.locator('.qlog-item[data-kind="answer"]').first();
  const passage = await first.getAttribute("data-passage");
  await first.locator(".qlog-q").click();
  await expect(page).toHaveURL(/\/en\/demo\/$/);
  await expect(lastBot(page).locator(".seg").first()).toHaveAttribute("data-cite", passage!);
  // A declined example is declined in the live demo too.
  await page.goto("/en/use-cases/");
  await page.locator('.qlog-item[data-kind="none"] .qlog-q').first().click();
  await expect(lastBot(page)).toHaveAttribute("data-kind", "none");
});

test("docs figures match the knowledge base (10 documents, 26 passages)", async ({ page, errors }) => {
  void errors;
  expect(KB.length).toBe(10);
  expect(PASSAGES.length).toBe(26);
  await page.goto("/en/docs/");
  await expect(page.getByTestId("library-table").locator("tbody tr")).toHaveCount(KB.length);
  await expect(page.getByTestId("passage-total")).toHaveText(String(PASSAGES.length));
});

test("security page shows real masking output, including what is not masked", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/security/");
  const out = page.getByTestId("masked-output");
  await expect(out.nth(0)).toHaveText(/\[phone hidden\].*\[email hidden\]/);
  await expect(out.nth(1)).toContainText("Dana Reyes");
  await expect(out.nth(1)).toContainText("CS-30577");
  await expect(out.nth(2)).toContainText("[phone hidden]");
  await expect(page.locator("main")).not.toContainText(/anonymi[sz]ation is complete|fully anonymi/i);
});

for (const l of LOCALES) {
  test(`${l}: no horizontal overflow at 320px on every page`, async ({ page, errors }) => {
    void errors;
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 320, height: 720 });
    for (const p of PAGES) {
      await page.goto(url(l, p));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, url(l, p)).toBeLessThanOrEqual(0);
    }
  });

  test(`${l}: accessibility basics on informational pages`, async ({ page, errors }) => {
    void errors;
    for (const p of INFO) {
      await page.goto(url(l, p));
      await expect(page.locator("header.site-header")).toHaveCount(1);
      await expect(page.locator("main#main")).toHaveCount(1);
      await expect(page.locator("footer.site-footer")).toHaveCount(1);
      const report = await page.evaluate(() => {
        const unnamed = Array.from(document.querySelectorAll("a[href], button, summary"))
          .filter((el) => !(el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.textContent || "").trim())
          .map((el) => el.outerHTML.slice(0, 100));
        const imgs = Array.from(document.querySelectorAll("img")).filter((i) => !i.getAttribute("alt")).map((i) => i.src);
        const svgs = Array.from(document.querySelectorAll("svg[role=img]")).filter((s) => !s.getAttribute("aria-labelledby") && !s.getAttribute("aria-label")).length;
        const levels = Array.from(document.querySelectorAll("main h1, main h2, main h3, main h4")).map((h) => Number(h.tagName[1]));
        const skips = levels.filter((lv, i) => i > 0 && lv > levels[i - 1]! + 1);
        const ids = Array.from(document.querySelectorAll("[id]")).map((e) => e.id);
        const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
        return { unnamed, imgs, svgs, skips, dupIds, first: levels[0] };
      });
      expect(report.unnamed, `${p} unnamed controls`).toEqual([]);
      expect(report.imgs, `${p} images without alt`).toEqual([]);
      expect(report.svgs).toBe(0);
      expect(report.first, `${p} first heading`).toBe(1);
      expect(report.skips, `${p} heading level skips`).toEqual([]);
      expect(report.dupIds, `${p} duplicate ids`).toEqual([]);
    }
  });

  test(`${l}: all links, images and icons resolve; the only external destination is iyc.global`, async ({ page, request, errors }) => {
    void errors;
    test.setTimeout(60_000);
    const seen = new Set<string>();
    for (const p of PAGES) {
      await page.goto(url(l, p));
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const refs = await page.evaluate(() => [
        ...Array.from(document.querySelectorAll("a[href]"), (a) => a.getAttribute("href")!),
        ...Array.from(document.querySelectorAll("img[src]"), (i) => i.getAttribute("src")!),
        ...Array.from(document.querySelectorAll('link[rel~="icon"], link[rel="manifest"], link[rel="apple-touch-icon"], meta[property="og:image"]'), (e) =>
          e.getAttribute("href") ?? e.getAttribute("content")!,
        ),
      ]);
      for (const ref of refs) {
        if (ref.startsWith("#")) {
          expect(await page.locator(`[id="${ref.slice(1)}"]`).count(), `${url(l, p)} ${ref}`).toBe(1);
          continue;
        }
        const abs = new URL(ref, page.url());
        const local = abs.origin === new URL(page.url()).origin || abs.host === "localhost:4178"; // og:image is absolute on NEXT_PUBLIC_SITE_URL
        if (!local) {
          expect(abs.href, `${url(l, p)} external link`).toBe("https://iyc.global/");
          continue;
        }
        const key = abs.pathname;
        if (seen.has(key)) continue;
        seen.add(key);
        const res = await request.get(key);
        expect(res.status(), `${url(l, p)} → ${key}`).toBe(200);
      }
    }
    expect(seen.size).toBeGreaterThan(15);
  });
}

test("text typed into the demo never appears in any network request", async ({ page, errors }) => {
  void errors;
  const secret = "zx-private-" + Date.now();
  const leaks: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes(secret) || (r.postData() ?? "").includes(secret)) leaks.push(r.url());
  });
  await page.goto("/en/demo/");
  await page.locator("#question").fill(`Is ${secret} covered by the warranty?`);
  await page.locator("#question").press("Enter");
  await page.locator("#inquiry").fill(`Order CS-12345 ${secret} arrived damaged, call 0000 1111 2222`);
  await page.getByRole("button", { name: "Classify & draft" }).click();
  await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
  await page.goto("/en/docs/");
  await page.goBack();
  expect(leaks).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const l of LOCALES) {
    test(`${l}: informational pages render fully and the FAQ disclosure works`, async ({ page, errors }) => {
      void errors;
      for (const p of INFO) {
        await page.goto(url(l, p));
        await expect(page.locator("h1")).toBeVisible();
        await expect(page.locator("aside.disclosure")).toBeVisible();
        await expect(page.locator("footer.site-footer")).toBeVisible();
      }
      await page.goto(url(l, "docs/"));
      const first = page.locator(".faq details").first();
      await first.locator("summary").click();
      await expect(first.locator("p")).toBeVisible();
      await page.goto(url(l, ""));
      await expect(page.locator(".preview-console").first()).toContainText(l === "en" ? "Seating frames" : "هياكل المقاعد");
    });
  }
});
