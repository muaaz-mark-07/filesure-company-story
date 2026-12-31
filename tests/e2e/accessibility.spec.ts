import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openFigures, openPage, test } from "./helpers";

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(violations.map(({ id, help, nodes }) => ({ id, help, targets: nodes.slice(0, 4).map((node) => node.target.join(" ")) }))).toEqual([]);
}

test("the page has no detectable accessibility problems", async ({ page }) => {
  await openPage(page);
  await expectNoViolations(page);
});

test("expanded content has no detectable accessibility problems", async ({ page }) => {
  await openPage(page);
  await openFigures(page);
  for (const id of ["S1001", "S1166"]) await page.locator(".register").getByRole("button", { name: new RegExp(id) }).click();
  await expectNoViolations(page);
});

test("the filing dialog has no detectable accessibility problems", async ({ page }) => {
  await openPage(page);
  await page.locator(".years").getByRole("button", { name: "Open filing S1081" }).click();
  await expectNoViolations(page);
});

test("Tab reaches every control, in page order", async ({ page }) => {
  await openPage(page);
  const total = await page.evaluate(() => {
    const controls = [...document.querySelectorAll<HTMLElement>("a[href], button, input, select, summary, [tabindex='0']")]
      .filter((element) => element.checkVisibility());
    controls.forEach((element, index) => element.setAttribute("data-tab", String(index)));
    return controls.length;
  });
  const visited: number[] = [];
  for (let index = 0; index < total; index += 1) {
    await page.keyboard.press("Tab");
    visited.push(await page.evaluate(() => Number(document.activeElement?.getAttribute("data-tab") ?? -1)));
  }
  expect(visited).toEqual(Array.from({ length: total }, (_, index) => index));
});

test("the skip link moves focus past the navigation", async ({ page }) => {
  await openPage(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});
