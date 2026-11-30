import { askQuestion, expect, lastBot, test } from "./helpers";

test.describe("English page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en/demo/");
  });

  test("renders with bilingual disclosure and simulated-engine label", async ({ page, errors }) => {
    void errors;
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Answers that show their sources.");
    const disc = page.getByRole("complementary", { name: "Concept demo disclosure" });
    await expect(disc.locator('p[lang="en"]')).toContainText("not a live AI model");
    await expect(disc.locator('p[lang="ar"]')).toContainText("ليس من نموذج ذكاء اصطناعي");
    await expect(page.locator(".engine-badge")).toContainText("not a live model");
  });

  test("suggested question → quoted answer whose source matches the library passage", async ({ page, errors }) => {
    void errors;
    await page.locator(".suggest").getByRole("button", { name: "How long is the warranty on chairs?" }).click();
    const bot = lastBot(page);
    await expect(bot).toHaveAttribute("data-kind", "answer");
    const seg = bot.locator(".seg").first();
    await expect(seg).toHaveAttribute("data-cite", "kb-03-1");
    const quoted = (await seg.textContent())!.trim();

    const card = page.locator(".source").first();
    await expect(card).toHaveAttribute("data-passage", "kb-03-1");
    const cardText = (await card.locator("blockquote").textContent())!;
    expect(cardText).toContain(quoted);

    await card.getByRole("link", { name: /Open in library/ }).click();
    const passage = page.locator("#kb-03-1");
    await expect(passage).toBeVisible();
    await expect(passage).toBeFocused();
    expect((await passage.locator(".passage-text").textContent())!).toBe(cardText);
  });

  test("citation button focuses its source card", async ({ page, errors }) => {
    void errors;
    await askQuestion(page, "How are fit-out projects billed?");
    await lastBot(page).getByRole("button", { name: /Source 1: KB-06 §2/ }).click();
    await expect(page.locator("#src-1-1")).toBeFocused();
  });

  test("unknown question is declined without sources", async ({ page, errors }) => {
    void errors;
    await page.getByRole("button", { name: /Try one it can't answer/ }).click();
    const bot = lastBot(page);
    await expect(bot).toHaveAttribute("data-kind", "none");
    await expect(bot).toContainText("so I won't guess");
    await expect(bot.locator(".cite")).toHaveCount(0);
    await expect(page.locator(".source")).toHaveCount(0);
    await expect(page.locator(".meter")).toHaveAttribute("data-pass", "false");
  });

  test("Arabic question on the English page is answered from the Arabic library", async ({ page, errors }) => {
    void errors;
    await askQuestion(page, "هل الاستشارات التصميمية مجانية؟");
    const bot = lastBot(page);
    await expect(bot).toHaveAttribute("data-kind", "answer");
    await expect(bot.locator(".msg-body")).toHaveAttribute("dir", "rtl");
    await expect(bot.locator(".seg").first()).toContainText("الاستشارات التصميمية مجانية");
    await expect(bot.locator(".lang-note")).toBeVisible();
  });

  test("reset clears the conversation and returns focus to the input", async ({ page, errors }) => {
    void errors;
    await askQuestion(page, "How long does delivery take?");
    await askQuestion(page, "refund");
    await expect(page.locator(".log .msg-bot")).toHaveCount(2);
    await page.getByRole("button", { name: "Reset conversation" }).click();
    await expect(page.locator(".log .msg")).toHaveCount(0);
    await expect(page.locator(".log-empty")).toBeVisible();
    await expect(page.locator("#question")).toBeFocused();
    await page.reload();
    await expect(page.locator(".log .msg")).toHaveCount(0);
  });

  test("conversation survives a reload in the same tab", async ({ page, errors }) => {
    void errors;
    await askQuestion(page, "How long does delivery take?");
    await expect(lastBot(page)).toHaveAttribute("data-kind", "answer");
    await page.reload();
    await expect(page.locator(".log .msg-bot")).toHaveCount(1);
  });

  test("user text is rendered as text, never as HTML", async ({ page, errors }) => {
    void errors;
    const payload = `<img src=x onerror="window.__xss=1"><script>window.__xss=2</script><b>bold</b>`;
    await askQuestion(page, payload);
    await expect(page.locator(".log .msg-user .msg-text").last()).toHaveText(payload);
    await expect(page.locator(".log img, .log script, .log b")).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();

    await page.locator("#inquiry").fill(payload);
    await page.getByRole("button", { name: "Classify & draft" }).click();
    await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
    await expect(page.locator(".ticket img, .ticket script, .ticket b")).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  });

  test("workflow: sample inquiry → classified ticket preview that is never sent", async ({ page, context, errors }) => {
    void errors;
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const requests: string[] = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.locator(".sample").first().click();
    await page.getByRole("button", { name: "Classify & draft" }).click();
    const ticket = page.locator(".ticket");
    await expect(ticket).toHaveAttribute("data-ready", "true");
    await expect(page.getByTestId("ticket-queue")).toHaveText("Delivery & installation");
    await expect(page.getByTestId("ticket-priority")).toHaveText("High");
    await expect(ticket).toContainText("CS-48213");
    await expect(ticket.locator(".stamp")).toHaveText("Preview — not created, not sent");
    await expect(page.getByTestId("ticket-reply")).toContainText("within 2 business hours");
    await expect(page.locator(".step").last()).toHaveAttribute("data-state", "done");

    const before = requests.length;
    await ticket.getByRole("button", { name: "Copy preview as JSON" }).click();
    await expect(ticket.locator(".copy-msg")).toHaveText("Copied to clipboard.");
    const clip = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
    expect(clip.status).toBe("preview-only-not-created-not-sent");
    await ticket.getByRole("button", { name: /Mark as reviewed/ }).click();
    await expect(ticket.locator(".copy-msg")).toContainText("Still not sent");
    expect(requests.slice(before), "no network requests from workflow actions").toEqual([]);
  });

  test("keyboard: type and submit with Enter, reach reset with Tab", async ({ page, errors }) => {
    void errors;
    await page.locator("#question").focus();
    await page.keyboard.type("Are design consultations free?");
    await page.keyboard.press("Enter");
    await expect(lastBot(page)).toHaveAttribute("data-kind", "answer");
    await expect(page.locator("#question")).toHaveValue("");
    // Shift+Enter inserts a newline instead of sending
    await page.keyboard.type("line one");
    await page.keyboard.press("Shift+Enter");
    await page.keyboard.type("line two");
    await expect(page.locator("#question")).toHaveValue("line one\nline two");
    const reset = page.getByRole("button", { name: "Reset conversation" });
    await reset.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".log .msg")).toHaveCount(0);
  });
});

test.describe("Arabic page", () => {
  test("RTL layout, Arabic copy and Arabic answers", async ({ page, errors }) => {
    void errors;
    await page.goto("/ar/demo/");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("إجابات تُظهر مصادرها.");
    await page.locator(".suggest").getByRole("button", { name: "ما مراحل مشروع التجهيز؟" }).click();
    const bot = lastBot(page);
    await expect(bot).toHaveAttribute("data-kind", "answer");
    await expect(bot.locator(".seg").first()).toHaveAttribute("data-cite", "kb-05-1");
    await expect(page.locator(".source").first()).toContainText("مراحل المشروع");
    await askQuestion(page, "ما رقم هاتف المدير التنفيذي؟");
    await expect(lastBot(page)).toHaveAttribute("data-kind", "none");
    await expect(lastBot(page)).toContainText("لن أخمّن");
  });

  test("Arabic workflow sample produces an Arabic draft", async ({ page, errors }) => {
    void errors;
    await page.goto("/ar/demo/");
    await page.locator('.sample[lang="ar"]').last().click();
    await page.getByRole("button", { name: "صنّف وأعدّ المسودة" }).click();
    await expect(page.locator(".ticket")).toHaveAttribute("data-ready", "true");
    await expect(page.getByTestId("ticket-queue")).toHaveText("الإرجاع والتلف");
    await expect(page.getByTestId("ticket-priority")).toHaveText("عالية");
    await expect(page.getByTestId("ticket-reply")).toHaveAttribute("dir", "rtl");
    await expect(page.getByTestId("ticket-reply")).toContainText("خلال ساعتي عمل");
  });
});
