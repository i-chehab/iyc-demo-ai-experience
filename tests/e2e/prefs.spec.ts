import { askQuestion, expect, lastBot, test } from "./helpers";

test("language switch keeps the section, remembers the locale and the root redirects to it", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/demo/#workflow");
  await page.getByRole("link", { name: "اقرأ هذه الصفحة بالعربية" }).click();
  await expect(page).toHaveURL(/\/ar\/demo\/#workflow$/);
  expect(await page.evaluate(() => localStorage.getItem("quirell:locale"))).toBe("ar");
  await page.goto("/");
  await expect(page).toHaveURL(/\/ar\/$/);
});

test("root redirects to English by default", async ({ page, errors }) => {
  void errors;
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
});

test("display preferences persist across reloads", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/demo/");
  await askQuestion(page, "How long does delivery take?");
  await expect(page.locator(".trace")).toBeVisible();
  await page.getByRole("button", { name: "Display options" }).click();
  await page.getByLabel("Show retrieval trace").uncheck();
  await expect(page.locator(".trace")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".log .msg-bot")).toHaveCount(1);
  await expect(page.locator(".trace")).toHaveCount(0);
});

test("?q= deep link asks once and is removed from the URL", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/demo/?q=" + encodeURIComponent("What does the Care Plan include?"));
  await expect(lastBot(page)).toHaveAttribute("data-kind", "answer");
  await expect(page).toHaveURL(/\/en\/demo\/$/);
});

test("hash deep link opens a library passage", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/demo/#kb-06-3");
  await expect(page.locator("#kb-06-3")).toBeVisible();
  await expect(page.locator("#kb-06")).toBeVisible();
});

test("knowledge map: selecting a document asks its question and lights the cited node", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/demo/");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.locator('.node[data-doc="kb-07"]').click();
  await expect(lastBot(page)).toHaveAttribute("data-kind", "answer");
  await expect(page.locator('.orbit-item:has(.node[data-doc="kb-07"])')).toHaveAttribute("data-state", "cited");
  await expect(page.locator(".orrery")).toHaveCSS("touch-action", "pan-y");
});

test("knowledge map animates, and stops when paused", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/demo/");
  const angle = () => page.locator(".orrery").evaluate((el) => (el as HTMLElement).style.getPropertyValue("--r2"));
  const a1 = await angle();
  await page.waitForTimeout(600);
  expect(await angle()).not.toBe(a1);
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.getByRole("button", { name: "Pause motion" })).toHaveAttribute("aria-pressed", "true");
  const p1 = await angle();
  await page.waitForTimeout(600);
  expect(await angle()).toBe(p1);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("map does not auto-rotate and the toggle is disabled", async ({ page, errors }) => {
    void errors;
    await page.goto("/en/demo/");
    const angle = () => page.locator(".orrery").evaluate((el) => (el as HTMLElement).style.getPropertyValue("--r2"));
    const a1 = await angle();
    await page.waitForTimeout(700);
    expect(await angle()).toBe(a1);
    await expect(page.locator(".orrery-toggle")).toBeDisabled();
    await page.locator(".sample").first().click();
    await page.locator(".row-actions .btn-ink").click();
    await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
  });
});

test("read-aloud: only after opting in, and only on click", async ({ page, errors }) => {
  void errors;
  await page.addInitScript(() => {
    const calls: { text: string; lang: string }[] = [];
    (window as unknown as { __speech: typeof calls }).__speech = calls;
    class U {
      text: string;
      lang = "";
      voice: unknown = null;
      rate = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(t: string) {
        this.text = t;
      }
    }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: U, configurable: true });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        speak: (u: U) => calls.push({ text: u.text, lang: u.lang }),
        cancel: () => {},
        getVoices: () => [{ lang: "en-GB", name: "Test EN" }],
      },
    });
  });
  await page.goto("/en/demo/");
  await askQuestion(page, "How long does delivery take?");
  await expect(lastBot(page).getByRole("button", { name: "Listen" })).toHaveCount(0);
  await page.getByRole("button", { name: "Display options" }).click();
  await page.getByLabel("Show read-aloud buttons").check();
  expect(await page.evaluate(() => (window as unknown as { __speech: unknown[] }).__speech.length)).toBe(0);
  await lastBot(page).getByRole("button", { name: "Listen" }).click();
  const calls = await page.evaluate(() => (window as unknown as { __speech: { text: string; lang: string }[] }).__speech);
  expect(calls).toHaveLength(1);
  expect(calls[0]!.lang).toBe("en-GB");
  expect(calls[0]!.text).toContain("business days");

  // No Arabic voice installed → a clear notice instead of silent failure.
  await askQuestion(page, "كم تستغرق مدة التوصيل؟");
  await lastBot(page).getByRole("button", { name: "Listen" }).click();
  await expect(lastBot(page).locator(".speech-notice")).toContainText("No voice for this language");
});

test("read-aloud unsupported: no Listen buttons, explanatory note", async ({ page, errors }) => {
  void errors;
  await page.addInitScript(() => {
    // Simulate a browser without speech synthesis.
    delete (window as unknown as Record<string, unknown>).speechSynthesis;
    delete (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance;
    Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true });
  });
  await page.goto("/en/demo/");
  await page.evaluate(() => {
    delete (window as unknown as Record<string, unknown>).speechSynthesis;
  });
  await page.getByRole("button", { name: "Display options" }).click();
  await page.getByLabel("Show read-aloud buttons").check();
  await askQuestion(page, "How long does delivery take?");
  await expect(lastBot(page).getByRole("button", { name: "Listen" })).toHaveCount(0);
  await expect(page.locator(".options-note")).toContainText("isn't available");
});
