import { expect, test as base, type Page } from "@playwright/test";

/** Every test also fails on console errors and uncaught exceptions, unless it expects them. */
export const test = base.extend<{ allowErrors: boolean; watchErrors: void }>({
  allowErrors: [false, { option: true }],
  watchErrors: [async ({ page, allowErrors }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await use();
    if (!allowErrors) expect(errors).toEqual([]);
  }, { auto: true }],
});

/** The charts load when they come near the screen. */
export const showCharts = (page: Page) => page.getByRole("heading", { name: "Money", exact: true }).scrollIntoViewIfNeeded();

export async function openPage(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tarangini Packaging Private Limited");
  await showCharts(page);
  await expect(page.locator(".recharts-bar-rectangle path").first()).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

/** Opens the table of exact figures, which is closed at first. */
export async function openFigures(page: Page) {
  await page.getByText("Exact figures for every year").click();
  return page.locator(".figures");
}

export { expect };
