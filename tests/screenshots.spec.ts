/**
 * Original (v1) screenshots → docs/screenshots/. Run with `pnpm shots:v1`
 * after `pnpm build`. Skipped unless SHOTS=1.
 */
import { chromium, devices, expect, test, type Browser, type Page } from "@playwright/test";

test.skip(!process.env.SHOTS, "set SHOTS=1 to capture screenshots");
test.describe.configure({ mode: "serial" });

const DIR = "docs/screenshots";
const DESK = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };

async function scrollToSection(page: Page, id: string) {
  await page.evaluate((sel) => {
    const el = document.getElementById(sel)!;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: "instant" as ScrollBehavior });
  }, id);
  await page.waitForTimeout(250);
}

async function ask(page: Page, q: string) {
  await page.locator("#question").fill(q);
  await page.locator("#question").press("Enter");
  await expect(page.locator(".log .msg-bot").last()).toBeVisible();
}

async function freeze(page: Page) {
  await page.getByRole("button", { name: /Pause motion|إيقاف الحركة/ }).click();
}

test("desktop EN", async ({ browser }) => {
  const ctx = await browser.newContext(DESK);
  const page = await ctx.newPage();
  await page.goto("/en/demo/");
  await page.evaluate(() => document.fonts.ready);
  await freeze(page);
  await page.screenshot({ path: `${DIR}/01-en-desktop-hero.png` });

  await ask(page, "How long is the warranty on chairs?");
  await scrollToSection(page, "assistant");
  await page.evaluate(() => window.scrollBy(0, 330));
  await page.screenshot({ path: `${DIR}/02-en-desktop-answer-sources.png` });

  await ask(page, "What is your CEO's phone number?");
  await page.screenshot({ path: `${DIR}/03-en-desktop-no-answer.png` });

  await page.locator(".sample").first().click();
  await page.locator(".row-actions .btn-ink").click();
  await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
  await scrollToSection(page, "workflow");
  await page.evaluate(() => window.scrollBy(0, 260));
  await page.screenshot({ path: `${DIR}/04-en-desktop-workflow-ticket.png` });
  await ctx.close();
});

test("desktop AR", async ({ browser }) => {
  const ctx = await browser.newContext(DESK);
  const page = await ctx.newPage();
  await page.goto("/ar/demo/");
  await page.evaluate(() => document.fonts.ready);
  await freeze(page);
  await page.locator('.node[data-doc="kb-05"]').click();
  await expect(page.locator(".log .msg-bot").last()).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }));
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${DIR}/05-ar-desktop-hero-map-cited.png` });

  await scrollToSection(page, "assistant");
  await page.evaluate(() => window.scrollBy(0, 330));
  await page.screenshot({ path: `${DIR}/06-ar-desktop-answer-sources.png` });

  await page.locator('.sample[lang="ar"]').last().click();
  await page.locator(".row-actions .btn-ink").click();
  await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
  await scrollToSection(page, "workflow");
  await page.evaluate(() => window.scrollBy(0, 260));
  await page.screenshot({ path: `${DIR}/07-ar-desktop-workflow-ticket.png` });
  await ctx.close();
});

test("mobile", async ({ browser }) => {
  for (const locale of ["en", "ar"] as const) {
    const ctx = await browser.newContext({ ...devices["Pixel 7"] });
    const page = await ctx.newPage();
    await page.goto(`/${locale}/demo/`);
    await page.evaluate(() => document.fonts.ready);
    await freeze(page);
    if (locale === "en") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${DIR}/08-en-mobile-hero.png` });
    }
    await ask(page, locale === "en" ? "Can I return a custom-made sofa?" : "هل يمكنكم استلام أثاثنا القديم؟");
    await scrollToSection(page, "assistant");
    await page.locator(".console").evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 110));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${DIR}/${locale === "en" ? "09" : "10"}-${locale}-mobile-chat.png` });
    await ctx.close();
  }
});

test("320px library", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto("/en/demo/#kb-02-3");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await scrollToSection(page, "library");
  await page.evaluate(() => window.scrollBy(0, 220));
  await page.screenshot({ path: `${DIR}/11-en-320-library.png` });
  await ctx.close();
});

test("no-WebGL + reduced-motion fallback", async () => {
  let b: Browser | null = null;
  try {
    b = await chromium.launch({ args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] });
    const ctx = await b.newContext({ ...DESK, reducedMotion: "reduce", baseURL: test.info().project.use.baseURL });
    const page = await ctx.newPage();
    await page.goto("/en/demo/");
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.node[data-doc="kb-04"]').click();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }));
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${DIR}/12-en-no-webgl-reduced-motion.png` });
    await ctx.close();
  } finally {
    await b?.close();
  }
});
