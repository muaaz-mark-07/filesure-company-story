import { expect, openFigures, openPage, showCharts, test } from "./helpers";

test("shows the story, the latest figures and the synthetic-data notices", async ({ page }) => {
  await openPage(page);
  await expect(page.getByText("Synthetic dataset", { exact: true })).toBeVisible();
  await expect(page.getByText("The company and all figures on this page are made up.")).toBeVisible();
  await expect(page.locator(".metric-value")).toHaveText(["₹11.25 crore", "₹1.02 crore", "₹9.10 kept"]);
  await expect(page.getByRole("link", { name: /^Check 2023.*first: its figures may be in crore, not lakh$/ })).toBeVisible();
});

test("tells the story of each year and links to what needs checking", async ({ page }) => {
  await openPage(page);
  const years = page.getByRole("region", { name: "Year by year" });
  await expect(years.locator(".year")).toHaveCount(9);
  await expect(years.locator(".year-gap")).toHaveCount(1);
  await expect(years.locator(".year-gap")).toContainText("No accounts for this year");
  await years.getByRole("link", { name: /^Check: There are no accounts/ }).click();
  await expect(page.locator("#finding-MISSING_FINANCIAL_YEAR-2020-21")).toBeInViewport();
  await years.getByRole("button", { name: "Company events only" }).click();
  await expect(years.locator(".year")).toHaveCount(4);
  await expect(page).toHaveURL(/show=events/);
});

test("draws no bar for the missing year and labels it instead", async ({ page }) => {
  await openPage(page);
  const chart = page.locator(".chart").first();
  await expect(chart.locator(".recharts-bar-rectangle path")).toHaveCount(8);
  await expect(chart.locator(".chart-gap")).toBeVisible();
  const row = (await openFigures(page)).getByRole("row", { name: /^2020–21/ });
  await expect(row).toContainText("No data");
  await expect(row).not.toContainText("₹");

  // The tinted column must sit on the missing year itself.
  const band = await chart.locator(".chart-missing path").boundingBox();
  const label = await chart.locator(".chart-gap").boundingBox();
  const slot = await chart.locator(".recharts-cartesian-grid").boundingBox();
  if (!band || !label || !slot) throw new Error("The missing year is not marked");
  expect(Math.abs(band.x + band.width / 2 - (label.x + label.width / 2))).toBeLessThan(2);
  expect(band.width).toBeLessThan(slot.width / 8);
});

test("traces a figure to its filing and returns focus afterwards", async ({ page }) => {
  await openPage(page);
  const tag = (await openFigures(page)).getByRole("button", { name: "Open filing S1171" });
  await tag.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Revised");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(tag).toBeFocused();
});

test("describes each chart and announces values to keyboard users", async ({ page }) => {
  await openPage(page);
  const chart = page.locator(".chart").first();
  await expect(chart.locator("svg.recharts-surface > desc")).toContainText("2020–21: no data");
  await expect(chart.locator("svg.recharts-surface > desc")).toContainText("2024–25: ₹11.25 crore");
  await chart.locator("svg.recharts-surface").focus();
  await page.keyboard.press("ArrowRight");
  await expect(chart.getByRole("status")).toContainText("lakh");
});

test("opens a shared link at the right section", async ({ page }) => {
  await page.goto("/#checks");
  await expect(page.getByRole("heading", { name: "Checks", exact: true })).toBeInViewport();
});

test("opening a filing leaves the rest of the page alone", async ({ page }) => {
  await openPage(page);
  await page.evaluate(() => {
    const counter = window as unknown as { changes: number };
    counter.changes = 0;
    new MutationObserver((records) => { counter.changes += records.length; })
      .observe(document.querySelector("main")!, { childList: true, subtree: true, characterData: true });
  });
  await page.locator(".years .tag").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { changes: number }).changes)).toBe(0);
});

test("opens the filing behind a chart bar", async ({ page }) => {
  await openPage(page);
  await page.locator(".chart").first().locator(".recharts-bar-rectangle path").last().click();
  await expect(page.getByRole("dialog", { name: /S1266/ })).toBeVisible();
});

test("shows both records of the duplicated filing and links to the finding", async ({ page }) => {
  await openPage(page);
  await (await openFigures(page)).getByRole("button", { name: "Open filing S1081" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("29/10/2019");
  await expect(dialog).toContainText("2019-10-29");
  await dialog.getByRole("link", { name: "The same filing appears twice" }).first().click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("#finding-DUPLICATE_FILING-S1081")).toBeInViewport();
});

test("keeps checks short on a phone and complete everywhere", async ({ page }) => {
  await openPage(page);
  const check = page.locator("#finding-MIXED_UNITS");
  await expect(check.getByText("Every amount was converted to rupees")).toBeVisible();
  const why = check.getByText("The bare numbers cannot be compared");
  if (page.viewportSize()?.width === 360) {
    await expect(why).toBeHidden();
    await check.getByText("More about this check").click();
  }
  await expect(why).toBeVisible();
  await expect(check.getByText("How it was found")).toBeVisible();
});

test("shows the evidence beside each finding", async ({ page }) => {
  await openPage(page);
  const finding = page.getByRole("article").filter({ hasText: "A loan repayment was filed before" });
  await expect(finding.getByText("30 Jun 2019")).toBeVisible();
  await expect(finding.getByText("20 Jan 2020")).toBeVisible();
});

test("searches, filters and expands the register", async ({ page }) => {
  await openPage(page);
  const filings = page.getByRole("region", { name: "Filings" });
  await expect(filings.getByRole("status")).toHaveText("Showing 19 of 19 records");
  await filings.getByLabel("Status").selectOption("Replaced");
  await expect(filings.getByRole("status")).toHaveText("Showing 1 of 19 records");
  await filings.getByRole("button", { name: /S1166/ }).click();
  await expect(filings.getByText("Replaced by the revised filing S1171.")).toBeVisible();
  await page.reload();
  await expect(filings.getByRole("status")).toHaveText("Showing 1 of 19 records");
  await filings.getByRole("searchbox").fill("nothing like this");
  await filings.getByRole("button", { name: "Clear filters" }).click();
  await expect(filings.getByRole("status")).toHaveText("Showing 19 of 19 records");
});

test.describe("when something fails to load", () => {
  test.use({ allowErrors: true });

  test("offers a retry that works", async ({ page }) => {
    await page.route("**/data/filings.json", (route) => route.fulfill({ status: 503 }), { times: 1 });
    await page.goto("/");
    await expect(page.getByRole("alert")).toContainText("HTTP 503");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Tarangini");
  });

  test("keeps the page and its table when the charts are unavailable", async ({ page }) => {
    await page.route("**/assets/FinancialCharts-*.js", (route) => route.abort());
    await page.goto("/");
    await showCharts(page);
    await expect(page.getByText("The charts could not be loaded.")).toBeVisible();
    await expect(page.locator(".figures tbody tr")).toHaveCount(9);
  });
});
