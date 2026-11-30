import { askQuestion, expect, lastBot, test } from "./helpers";

// The knowledge map is DOM/SVG/CSS, not WebGL. This project launches Chromium
// with WebGL disabled to confirm nothing depends on it.
test("works with WebGL disabled", async ({ page, errors }) => {
  void errors;
  await page.goto("/en/demo/");
  const gl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl") || c.getContext("webgl2"));
  });
  expect(gl).toBe(false);
  await expect(page.locator(".orrery .node")).toHaveCount(10);
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.locator('.node[data-doc="kb-02"]').click();
  await expect(lastBot(page)).toHaveAttribute("data-kind", "answer");
  await askQuestion(page, "Do you sell cars?");
  await expect(lastBot(page)).toHaveAttribute("data-kind", "none");
});
