import { expect, test as base, type Page } from "@playwright/test";

/** Fails a test if the page logs console errors or throws. */
export const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    await provide(errors);
    expect(errors, "console errors").toEqual([]);
  },
});
export { expect };

export async function askQuestion(page: Page, q: string) {
  const input = page.locator("#question");
  await input.fill(q);
  await input.press("Enter");
}

export const lastBot = (page: Page) => page.locator(".log .msg-bot").last();
