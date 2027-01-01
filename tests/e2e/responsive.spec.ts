import type { Page } from "@playwright/test";
import { expect, openFigures, openPage, showCharts, test } from "./helpers";

const expectNoSidewaysScroll = async (page: Page) => {
  const { content, screen } = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth, screen: document.documentElement.clientWidth,
  }));
  expect(content).toBeLessThanOrEqual(screen);
  expect(content).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
};

test("never scrolls sideways, even with everything expanded", async ({ page }) => {
  await openPage(page);
  await expectNoSidewaysScroll(page);
  await openFigures(page);
  for (const toggle of await page.locator(".row-toggle").all()) await toggle.click();
  await expectNoSidewaysScroll(page);
});

test("chart year labels do not overlap", async ({ page }) => {
  await openPage(page);
  for (const chart of await page.locator(".chart").all()) {
    const boxes = await chart.locator(".chart-tick tspan:first-child").evaluateAll((labels) =>
      labels.map((label) => {
        const { left, right } = label.getBoundingClientRect();
        return { left, right };
      }));
    expect(boxes).toHaveLength(9);
    for (const [index, box] of boxes.slice(1).entries()) expect(box.left).toBeGreaterThan(boxes[index]!.right);
  }
});

test("chart labels stay readable with 40 years and long names", async ({ page }) => {
  const filings = Array.from({ length: 40 }, (_, index) => ({
    id: `S${index}`, form: "Accounts", filed: `${1981 + index}-10-20`, unit: "lakhs", revenue: 100 + index * 20, profit: index,
    financial_year: `${1980 + index}-${String((81 + index) % 100).padStart(2, "0")}`,
  })).filter((_, index) => index < 10 || index > 13);
  const company = "Shri Venkateswara International Packaging And Allied Industrial Manufacturing Solutions Private Limited";
  await page.route("**/data/filings.json", (route) => route.fulfill({ json: { company, filings } }));
  await page.goto("/");
  await showCharts(page);
  await expect(page.locator(".recharts-bar-rectangle path").first()).toBeVisible();
  await expectNoSidewaysScroll(page);
  const chart = page.locator(".chart").first();
  await expect(chart.locator(".chart-gap")).toHaveCount(1);
  const boxes = await chart.locator(".chart-tick tspan:first-child:not(.chart-gap)").evaluateAll((labels) =>
    labels.map((label) => { const { left, right } = label.getBoundingClientRect(); return { left, right }; }));
  expect(boxes.length).toBeGreaterThan(5);
  for (const [index, box] of boxes.slice(1).entries()) expect(box.left).toBeGreaterThan(boxes[index]!.right);
});

test("section links land below the sticky header", async ({ page }) => {
  await openPage(page);
  await page.getByRole("navigation").getByRole("link", { name: "Checks" }).click();
  const heading = page.getByRole("heading", { name: "Checks", exact: true });
  await expect(heading).toBeInViewport();
  await expect.poll(async () => {
    const header = await page.locator(".page-header").boundingBox();
    const title = await heading.boundingBox();
    return header && title ? title.y >= header.y + header.height : false;
  }).toBe(true);
  await expect(page.getByRole("navigation").getByRole("link", { name: "Checks" })).toHaveAttribute("aria-current", "location");
});

test("charts load only when needed, without moving the page", async ({ page }) => {
  const loaded: string[] = [];
  page.on("request", (request) => loaded.push(request.url()));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const chartsRequested = () => loaded.some((url) => url.includes("FinancialCharts"));
  if (page.viewportSize()?.width === 360) expect(chartsRequested()).toBe(false);

  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  await showCharts(page);
  await expect(page.locator(".recharts-bar-rectangle path").first()).toBeVisible();
  expect(chartsRequested()).toBe(true);
  expect(await height()).toBe(before);
});

test("no text is cut off in the header or the tables", async ({ page }) => {
  await openPage(page);
  await openFigures(page);
  const right = await page.locator(".page-header nav a, .figures td, .register td, .register th, .year-side dd, .tag, .chart-label").evaluateAll((cells) =>
    Math.max(...cells.filter((cell) => cell.checkVisibility()).map((cell) => cell.getBoundingClientRect().right)));
  expect(right).toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test("the exact figures stay inside their panel and chart tooltips stay on screen", async ({ page }) => {
  await openPage(page);
  await openFigures(page);
  const [table, panel] = await Promise.all([page.locator(".figures").boundingBox(), page.locator(".exact").boundingBox()]);
  expect(table!.x + table!.width).toBeLessThanOrEqual(panel!.x + panel!.width + 0.5);

  // Tooltips answer to a whole column, so point at each year's column instead of its bar, which can be very short.
  const chart = page.locator(".chart").last();
  await chart.scrollIntoViewIfNeeded();
  const plot = (await chart.locator(".recharts-cartesian-grid").boundingBox())!;
  for (const column of [0, 1, 2, 3, 5, 6, 7, 8]) {
    await page.mouse.move(plot.x + (plot.width * (column + 0.5)) / 9, plot.y + plot.height / 2);
    const tooltip = await page.locator(".chart-tooltip").boundingBox();
    expect(tooltip!.x).toBeGreaterThanOrEqual(0);
    expect(tooltip!.x + tooltip!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});

for (const width of [320, 375, 390, 430, 844, 1024, 1440]) {
  test(`fits a ${width}px wide screen with everything open`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Sets its own width, so one run is enough");
    await page.setViewportSize({ width, height: width === 844 ? 390 : 800 });
    await openPage(page);
    await openFigures(page);
    for (const toggle of await page.locator(".row-toggle").all()) await toggle.click();
    await expectNoSidewaysScroll(page);
    const linkHeights = await page.locator(".page-header nav a").evaluateAll((links) => links.map((link) => link.clientHeight));
    expect(new Set(linkHeights).size).toBe(1);
    const [table, panel] = await Promise.all([page.locator(".figures").boundingBox(), page.locator(".exact").boundingBox()]);
    expect(table!.x + table!.width).toBeLessThanOrEqual(panel!.x + panel!.width + 0.5);
  });
}
