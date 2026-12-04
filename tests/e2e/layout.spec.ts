import { expect, test } from "./helpers";

for (const locale of ["en", "ar"]) {
  test(`${locale}: no horizontal overflow at 320px`, async ({ page, errors }) => {
    void errors;
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(`/${locale}/demo/`);
    await page.locator(".suggest").getByRole("button", { name: locale === "en" ? "How long does delivery take?" : "كم تستغرق مدة التوصيل؟" }).first().click();
    await page.locator(".sample").first().click();
    await page.locator(".row-actions .btn-ink").click();
    await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test(`${locale}: every control has an accessible name`, async ({ page, errors }) => {
    void errors;
    await page.goto(`/${locale}/demo/`);
    await page.locator(".suggest .chip").first().click();
    const unnamed = await page.evaluate(() =>
      Array.from(document.querySelectorAll("button, a[href], textarea, input, [role=button]"))
        .filter((el) => (el as HTMLElement).offsetParent !== null || el.closest("[hidden]") === null)
        .filter((el) => {
          const label =
            el.getAttribute("aria-label") ||
            (el.id && document.querySelector(`label[for="${el.id}"]`)?.textContent) ||
            el.closest("label")?.textContent ||
            (el as HTMLElement).innerText ||
            el.textContent ||
            el.getAttribute("title");
          return !label || !label.trim();
        })
        .map((el) => el.outerHTML.slice(0, 120)),
    );
    expect(unnamed).toEqual([]);
  });

  test(`${locale}: links resolve (in-page anchors exist, external only to iyc.global)`, async ({ page, request, errors }) => {
    void errors;
    await page.goto(`/${locale}/demo/`);
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")!));
    for (const href of new Set(hrefs)) {
      if (href.startsWith("#")) {
        expect(await page.locator(`[id="${href.slice(1)}"]`).count(), href).toBe(1);
      } else if (/^https?:/.test(href)) {
        expect(href).toBe("https://iyc.global/");
      } else {
        const res = await request.get(href);
        expect(res.status(), href).toBe(200);
      }
    }
  });
}

test("metadata, alternates and preview assets exist", async ({ page, request, errors }) => {
  void errors;
  await page.goto("/en/");
  await expect(page).toHaveTitle(/Quirell/);
  await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute("href", /\/ar\/$/);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toMatch(/\/og-en\.png$/);
  for (const p of ["/og-en.png", "/og-ar.png", "/favicon.svg", "/icon-192.png", "/icon-512.png", "/apple-icon.png", "/manifest.webmanifest"]) {
    const res = await request.get(p);
    expect(res.status(), p).toBe(200);
  }
});

test("only same-origin requests are made during normal use", async ({ page, baseURL, errors }) => {
  void errors;
  const external: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!) && !r.url().startsWith("data:")) external.push(r.url());
  });
  await page.goto("/en/demo/");
  await page.locator(".suggest .chip").first().click();
  await page.goto("/ar/demo/");
  await page.locator(".suggest .chip").first().click();
  expect(external).toEqual([]);
});
