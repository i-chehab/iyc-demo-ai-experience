/**
 * Commercial site (v2) evidence → docs/screenshots/commercial-v2/.
 * Run with `pnpm shots` after `pnpm build`. Skipped unless SHOTS=1.
 * Desktop: 1440×900 viewport at device scale 2. Mobile: Pixel 7 emulation.
 * Viewport captures (not full-page) so each image shows one readable state.
 */
import { devices, expect, test, type Browser, type Page } from "@playwright/test";

test.skip(!process.env.SHOTS, "set SHOTS=1 to capture screenshots");
test.describe.configure({ mode: "serial" });

const DIR = "docs/screenshots/commercial-v2";
const DESK = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };

async function open(browser: Browser, opts: Parameters<Browser["newContext"]>[0], path: string) {
  const ctx = await browser.newContext({ reducedMotion: "reduce", ...opts });
  const page = await ctx.newPage();
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

/** Scroll so the element sits just below the sticky header, then let lazy images load. */
async function at(page: Page, selector: string, offset = 84) {
  await page.evaluate(
    ({ sel, off }) => {
      const el = document.querySelector(sel)!;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: "instant" as ScrollBehavior });
    },
    { sel: selector, off: offset },
  );
  await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete || i.loading === "lazy"));
  await page.waitForTimeout(300);
}

async function ask(page: Page, q: string) {
  await page.locator("#question").fill(q);
  await page.locator("#question").press("Enter");
  await expect(page.locator(".log .msg-bot").last()).toBeVisible();
}

test("desktop EN", async ({ browser }) => {
  const { ctx, page } = await open(browser, DESK, "/en/");
  await page.screenshot({ path: `${DIR}/01-en-desktop-home-hero.png` });
  await at(page, "#flow-title", 120);
  await page.screenshot({ path: `${DIR}/02-en-desktop-home-knowledge-to-action.png` });
  await page.goto("/en/product/");
  await at(page, "#answers", 100);
  await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete));
  await page.screenshot({ path: `${DIR}/03-en-desktop-product-cited-answers.png` });
  await at(page, "#compare-title", 120);
  await page.screenshot({ path: `${DIR}/04-en-desktop-product-sandbox-vs-production.png` });
  await page.goto("/en/use-cases/");
  await at(page, "#support", 70);
  await page.screenshot({ path: `${DIR}/05-en-desktop-use-cases-support.png` });
  await page.goto("/en/docs/");
  await at(page, "#scoring", 90);
  await page.screenshot({ path: `${DIR}/06-en-desktop-docs-scoring-gate.png` });
  await page.goto("/en/security/");
  await at(page, "#masking", 70);
  await page.screenshot({ path: `${DIR}/07-en-desktop-security-masking-limits.png` });
  await page.goto("/en/about/");
  await page.screenshot({ path: `${DIR}/08-en-desktop-about.png` });
  await page.goto("/en/demo/");
  await ask(page, "How long is the warranty on chairs?");
  await at(page, "#assistant", 40);
  await page.evaluate(() => window.scrollBy(0, 330));
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${DIR}/09-en-desktop-demo-answer-sources.png` });
  await ctx.close();
});

test("desktop AR", async ({ browser }) => {
  const { ctx, page } = await open(browser, DESK, "/ar/");
  await page.screenshot({ path: `${DIR}/10-ar-desktop-home-hero.png` });
  await page.goto("/ar/use-cases/");
  await at(page, "#operations", 70);
  await page.screenshot({ path: `${DIR}/11-ar-desktop-use-cases-operations.png` });
  await page.goto("/ar/docs/");
  await at(page, "#workflow", 90);
  await page.screenshot({ path: `${DIR}/12-ar-desktop-docs-workflow-rules.png` });
  await page.goto("/ar/demo/");
  await page.locator('.sample[lang="ar"]').last().click();
  await page.locator(".row-actions .btn-ink").click();
  await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
  await at(page, "#workflow", 40);
  await page.evaluate(() => window.scrollBy(0, 260));
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${DIR}/13-ar-desktop-demo-ticket-preview.png` });
  await ctx.close();
});

test("mobile EN/AR", async ({ browser }) => {
  const phone = { ...devices["Pixel 7"] };
  {
    const { ctx, page } = await open(browser, phone, "/en/");
    await page.screenshot({ path: `${DIR}/14-en-mobile-home.png` });
    await page.locator(".nav-menu summary").click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${DIR}/15-en-mobile-menu-open.png` });
    await page.goto("/en/demo/");
    await ask(page, "Can I return a custom-made sofa?");
    await at(page, ".console", 124);
    await page.screenshot({ path: `${DIR}/16-en-mobile-demo-chat.png` });
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, phone, "/ar/");
    await page.screenshot({ path: `${DIR}/17-ar-mobile-home.png` });
    await page.goto("/ar/demo/");
    await ask(page, "ما مدة الضمان على الكراسي؟");
    await at(page, ".console", 124);
    await page.screenshot({ path: `${DIR}/18-ar-mobile-demo-chat.png` });
    await page.goto("/ar/security/");
    await at(page, "#storage", 70);
    await page.screenshot({ path: `${DIR}/19-ar-mobile-security-storage.png` });
    await ctx.close();
  }
});

test("320px and no-JavaScript", async ({ browser }) => {
  {
    const { ctx, page } = await open(browser, { viewport: { width: 320, height: 720 }, deviceScaleFactor: 2 }, "/en/use-cases/");
    await at(page, "#support", 70);
    await page.screenshot({ path: `${DIR}/20-en-320-use-cases.png` });
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, { ...DESK, javaScriptEnabled: false }, "/en/docs/");
    await page.locator(".faq details").first().locator("summary").click();
    await at(page, "#faq", 90);
    await page.screenshot({ path: `${DIR}/21-en-desktop-docs-faq-no-javascript.png` });
    await ctx.close();
  }
});
