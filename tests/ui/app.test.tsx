// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "../../src/app/App";
import { PageBoundary } from "../../src/app/PageBoundary";
import { CompanyPage } from "../../src/app/CompanyPage";
import { buildCompanyViewModel } from "../../src/engine/buildCompanyViewModel";
import { accounts, dataset, readSource } from "../fixtures";

beforeEach(() => {
  // jsdom has no layout, and may not implement modal dialogs.
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

const show = (input: unknown = readSource()) => {
  render(<CompanyPage model={buildCompanyViewModel(input)} />);
  return userEvent.setup();
};
const region = (name: string) => within(screen.getByRole("region", { name }));
const figures = () => within(screen.getByRole("table", { name: "Financial figures by year", hidden: true }));

it("shows the company, disclaimer and every section", () => {
  show();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Tarangini Packaging Private Limited");
  expect(screen.getByText("Synthetic dataset")).toBeTruthy();
  for (const name of ["Money", "Year by year", "Checks", "Filings"]) expect(screen.getByRole("region", { name })).toBeTruthy();
});

it("shows the missing year as no data, never as zero", () => {
  show();
  const row = figures().getByRole("row", { name: /^2020–21/, hidden: true });
  expect(row.textContent).toContain("No data");
  expect(row.textContent).not.toMatch(/₹|0\.00/);
});

it("opens both records behind a duplicated filing", async () => {
  const user = show();
  await user.click(screen.getByText("Exact figures for every year"));
  await user.click(figures().getByRole("button", { name: "Open filing S1081" }));
  const dialog = within(screen.getByRole("dialog"));
  expect(dialog.getByText("2 source records have this ID.")).toBeTruthy();
  expect(dialog.getByRole("row", { name: "Filing date 29/10/2019 29 Oct 2019" })).toBeTruthy();
  await user.click(dialog.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("links every in-page anchor to something on the page", () => {
  show();
  const anchors = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  expect(anchors.length).toBeGreaterThan(8);
  for (const anchor of anchors) expect(document.getElementById(anchor.hash.slice(1)), anchor.hash).not.toBeNull();
});

it("filters the register, expands a record and clears the filters", async () => {
  const user = show();
  const filings = region("Filings");
  expect(filings.getAllByRole("button", { name: /details/ })).toHaveLength(19);

  await user.type(filings.getByRole("searchbox"), "s1081");
  expect(filings.getByRole("status").textContent).toBe("Showing 2 of 19 records");
  const [, second] = filings.getAllByRole("button", { name: /details/ });
  await user.click(second!);
  expect(second!.getAttribute("aria-expanded")).toBe("true");
  expect(filings.getByText(/Same content as record 7/)).toBeTruthy();

  await user.selectOptions(filings.getByLabelText("Type"), "Incorporation");
  await user.click(filings.getByRole("button", { name: "Clear filters" }));
  await user.selectOptions(filings.getByLabelText("Status"), "Replaced");
  expect(filings.getByRole("status").textContent).toBe("Showing 1 of 19 records");
  await user.click(filings.getByRole("button", { name: "Clear filters" }));
  expect(filings.getByRole("status").textContent).toBe("Showing 19 of 19 records");
  expect(document.activeElement).toBe(filings.getByRole("searchbox"));
  expect(filings.queryByRole("button", { name: "Clear filters" })).toBeNull();
});

it("shows a message instead of a blank page when something breaks", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const Broken = () => { throw new Error("internal detail"); };
  render(<PageBoundary><Broken /></PageBoundary>);
  expect(screen.getByRole("alert").textContent).toContain("Reload it to try again");
  expect(document.body.textContent).not.toContain("internal detail");
  vi.restoreAllMocks();
});

it("explains empty and partly unreadable data", () => {
  show(dataset());
  expect(screen.getByText("The supplied filings contain no accounts to chart.")).toBeTruthy();
  expect(screen.getByText("There are no filings to tell a story from.")).toBeTruthy();
  expect(screen.getByText("The source file contains no filings.")).toBeTruthy();
  cleanup();
  show(dataset(null, accounts("A1", "2019-20", 10, { filed: "soon" })));
  expect(screen.getByText(/2 records have fields that could not be read/)).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Filings with no readable date or year" })).toBeTruthy();
});

it("offers a retry when loading fails, then recovers", async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response("", { status: 500 }))
    .mockImplementation(async () => new Response(JSON.stringify(readSource())));
  vi.stubGlobal("fetch", fetchMock);
  render(<App />);
  expect((await screen.findByRole("alert")).textContent).toContain("HTTP 500");
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Tarangini"));
});

it("keeps filters in the address and ignores unknown values", async () => {
  window.history.replaceState(null, "", "/?status=superseded&show=nonsense");
  const user = show();
  expect(region("Filings").getByRole("status").textContent).toBe("Showing 1 of 19 records");
  expect(screen.getByRole("button", { name: "Whole story" }).getAttribute("aria-pressed")).toBe("true");
  await user.click(screen.getByRole("button", { name: "Company events only" }));
  expect(window.location.search).toBe("?status=superseded&show=events");
  expect(region("Year by year").queryByText("The first accounts show a loss")).toBeNull();
  expect(region("Year by year").getByText("Farah Khan joined as a director")).toBeTruthy();
  cleanup();
  window.history.replaceState(null, "", "/?status=nonsense");
  show();
  expect(region("Filings").getByRole("status").textContent).toBe("Showing 19 of 19 records");
});
