import { afterEach, describe, expect, it, vi } from "vitest";
import { loadCompanyData } from "../../src/data/loadCompanyData";
import { buildCompanyViewModel } from "../../src/engine/buildCompanyViewModel";
import { accounts, dataset, readSource } from "../fixtures";

const build = (...filings: unknown[]) => buildCompanyViewModel(dataset(...filings));
const codes = (model: ReturnType<typeof build>) => model.findings.map((finding) => finding.code);

it.each([null, [], "text", {}, { company: "X" }, { company: "", filings: [] }, { company: "X", filings: {} }])(
  "rejects an unreadable dataset: %j", (input) =>
    expect(() => buildCompanyViewModel(input)).toThrow(expect.objectContaining({ name: "DatasetError", kind: "format" })));

it("handles an empty filings list", () => {
  const model = build();
  expect(model).toMatchObject({ financials: [], findings: [], register: [] });
  expect(model.metrics.every((metric) => metric.value === null && metric.unavailableReason)).toBe(true);
});

it("keeps malformed and unknown records next to valid ones", () => {
  const model = build(null, "text", { form: "Merger", id: "M1", filed: "2020-01-01" }, accounts("A1", "2019-20", 10));
  expect(model.register.map((entry) => entry.parseStatus)).toEqual(["invalid", "invalid", "partial", "valid"]);
  expect(model.register[0]?.raw).toBeNull();
  expect(codes(model)).toEqual(["FILING_INCOMPLETE", "FILING_INCOMPLETE", "FORM_UNKNOWN"]);
  expect(model.financials[0]?.revenueInr).toBe(1_000_000);
});

it("does not use amounts without a supported unit", () => {
  for (const unit of [undefined, "millions"]) {
    const model = build(accounts("A1", "2019-20", 10, { unit }));
    expect(codes(model)).toEqual(["UNIT_UNKNOWN"]);
    expect(model.financials[0]).toMatchObject({ status: "incomplete", revenueInr: null });
  }
});

it("excludes only the invalid amount", () => {
  const [row] = build(accounts("A1", "2019-20", "ten")).financials;
  expect(row).toMatchObject({ status: "incomplete", revenueInr: null, profitInr: 100_000, selectedFilingId: "A1" });
});

it("puts unreadable dates in the undated group", () => {
  const model = build(accounts("A1", "2019-20", 10, { filed: "31/02/2020" }));
  expect(model.timeline.dated).toEqual([]);
  expect(model.timeline.undated).toHaveLength(1);
  expect(codes(model)).toEqual(["DATE_UNPARSEABLE"]);
});

describe("duplicates and conflicts", () => {
  it("treats equal amounts in different units as the same content", () => {
    const model = build(accounts("A1", "2019-20", 638, { profit: 54 }), accounts("A1", "2019-20", 6.38, { profit: 0.54, unit: "crores" }));
    expect(codes(model)).toEqual(["DUPLICATE_FILING"]);
  });

  it("quarantines a repeated ID with different content", () => {
    const model = build(accounts("A1", "2019-20", 10), accounts("A1", "2019-20", 11));
    expect(codes(model)).toEqual(["FILING_ID_CONFLICT", "AMBIGUOUS_ACCOUNTS"]);
    expect(model.financials[0]).toMatchObject({ status: "ambiguous", revenueInr: null });
    expect(model.register.map((entry) => entry.status)).toEqual(["conflict", "conflict"]);
  });

  it("does not merge similar filings with different or missing IDs", () => {
    const shares = { form: "Share allotment", filed: "2020-01-01", shares: 1, raised_inr: 1 };
    expect(build({ ...shares, id: "A" }, { ...shares, id: "B" }, shares, shares).summary.distinctFilingCount).toBe(4);
  });
});

it("flags look-alike filings with different IDs, and keeps both", () => {
  const shares = { form: "Share allotment", filed: "2020-01-01", shares: 1, raised_inr: 1 };
  const model = build({ ...shares, id: "A" }, { ...shares, id: "B", filed: " 2020-01-01" }, { ...shares, id: "C", shares: 2 });
  expect(model.findings).toMatchObject([{ code: "POSSIBLE_DUPLICATE", title: "A and B may be the same filing", treatment: "review_required" }]);
  expect(model.summary.distinctFilingCount).toBe(3);
});

it("mentions mixed units and date styles only when they are mixed", () => {
  const first = accounts("A1", "2018-19", 100);
  expect(codes(build(first, accounts("A2", "2019-20", 100)))).toEqual([]);
  expect(codes(build(first, accounts("A2", "2019-20", 1, { unit: "crores" })))).toEqual(["MIXED_UNITS"]);
  expect(codes(build(first, accounts("A2", "2019-20", 100, { filed: "30/10/2020" })))).toEqual(["MIXED_DATE_STYLES"]);
});

it("does not call equal figures in different years a duplicate", () => {
  expect(codes(build(accounts("A1", "2018-19", 10), accounts("A2", "2019-20", 10)))).toEqual([]);
});

it("reports numbers given as text and amounts too large to use", () => {
  for (const revenue of ["10", "1,000", Number.MAX_SAFE_INTEGER, Number.NaN]) {
    const model = build(accounts("A1", "2019-20", revenue));
    expect(model.financials[0]).toMatchObject({ status: "incomplete", revenueInr: null });
    expect(codes(model)).toEqual(["FILING_INCOMPLETE"]);
  }
});

it("never changes the input, even when it is frozen", () => {
  const freeze = (value: unknown): unknown => {
    if (value && typeof value === "object") Object.values(Object.freeze(value)).forEach(freeze);
    return value;
  };
  expect(() => buildCompanyViewModel(freeze(readSource()))).not.toThrow();
});

it("keeps loan checks quick when there are thousands of them", () => {
  const filings = Array.from({ length: 4000 }, (_, index) => ({
    id: `S${index}`, form: index % 2 ? "Loan registered" : "Loan repaid", filed: index % 2 ? "2020-01-01" : "2019-01-01",
    lender: `Bank ${Math.floor(index / 2)}`, amount_inr: 5,
  }));
  const start = performance.now();
  expect(build(...filings).findings).toHaveLength(2000);
  // Took over 6 seconds when each repayment sorted every filing. The limit is loose so slow machines pass.
  expect(performance.now() - start).toBeLessThan(3000);
});

describe("revisions", () => {
  it("does not choose between filings when none is marked as revised", () => {
    const model = build(accounts("A1", "2019-20", 10), accounts("A2", "2019-20", 11, { filed: "2021-01-01", note: "Not revised" }));
    expect(codes(model)).toEqual(["AMBIGUOUS_ACCOUNTS"]);
    expect(model.financials[0]).toMatchObject({ selectedFilingId: null, otherFilingIds: ["A1", "A2"] });
  });

  it("does not choose between several revised filings", () => {
    const note = "Revised";
    expect(codes(build(accounts("A1", "2019-20", 10, { note }), accounts("A2", "2019-20", 11, { note })))).toEqual(["AMBIGUOUS_ACCOUNTS"]);
  });

  it("does not fall back to the original when the revised filing is unusable", () => {
    const model = build(accounts("A1", "2019-20", 10), accounts("A2", "2019-20", 11, { note: "Revised", unit: "?" }));
    expect(model.financials[0]).toMatchObject({ status: "incomplete", revenueInr: null });
  });
});

it("flags revenue movements only at or beyond the thresholds", () => {
  const flagged = (before: number, after: number) =>
    codes(build(accounts("A1", "2019-20", before), accounts("A2", "2020-21", after))).length === 1;
  expect([flagged(100, 51), flagged(100, 50), flagged(100, 599), flagged(100, 600)]).toEqual([false, true, false, true]);
});

it("suggests another unit only when it settles the changes on both sides", () => {
  const middle = (revenue: number, unit = "lakhs") =>
    build(accounts("A1", "2018-19", 600), accounts("A2", "2019-20", revenue, { unit }), accounts("A3", "2020-21", 900))
      .findings.map((finding) => finding.uncertainty).join(" ");
  expect(middle(7)).toContain("meant to be in crore");
  expect(middle(0.5)).not.toContain("meant to be");
  expect(middle(700)).toBe("");
  expect(build(accounts("A1", "2018-19", 600), accounts("A2", "2019-20", 7)).overview.caution?.text).toBe("Check the latest figures before relying on them");
});

it("does not guess a date that could be read two ways", () => {
  const model = build(accounts("A1", "2019-20", 10, { filed: "05/04/2020" }));
  expect(model.register[0]).toMatchObject({ filedRaw: "05/04/2020", filedDate: null });
  expect(model.findings[0]?.explanation).toContain("two different days");
});

it("handles zero and negative revenue without a division", () => {
  const model = build(accounts("A1", "2018-19", 0), accounts("A2", "2019-20", -5), accounts("A3", "2020-21", 5));
  expect(model.financials.map((row) => row.revenueGrowthPct.value)).toEqual([null, null, null]);
  expect(model.financials.map((row) => row.marginPct.value)).toEqual([null, null, 20]);
});

it("accepts a repayment that follows a matching registration", () => {
  const loan = (id: string, form: string, filed: string) => ({ id, form, filed, lender: "Bank", amount_inr: 5 });
  const early = loan("L1", "Loan registered", "2019-01-01");
  const repaid = loan("L2", "Loan repaid", "2020-01-01");
  const late = loan("L3", "Loan registered", "2021-01-01");
  expect(codes(build(early, repaid, late))).toEqual([]);
  expect(codes(build(repaid, late))).toEqual(["LOAN_EVENT_CHRONOLOGY"]);
});

it("processes 10,000 filings", () => {
  const filings = Array.from({ length: 10_000 }, (_, index) => ({
    id: `L${index}`, form: index % 2 ? "Loan repaid" : "Loan registered", filed: "2020-01-01", lender: `Bank ${index % 500}`, amount_inr: index,
  }));
  expect(build(...filings).register).toHaveLength(10_000);
});

describe("loadCompanyData", () => {
  afterEach(() => vi.unstubAllGlobals());
  const respond = (body: string, status = 200) => vi.stubGlobal("fetch", async () => new Response(body, { status }));

  it("returns the view model", async () => {
    respond(JSON.stringify(dataset()));
    expect((await loadCompanyData()).company).toBe("Test Co");
  });
  it("reports failed requests, invalid JSON and network errors", async () => {
    respond("", 404);
    await expect(loadCompanyData()).rejects.toMatchObject({ kind: "network" });
    respond("{oops");
    await expect(loadCompanyData()).rejects.toMatchObject({ kind: "format" });
    vi.stubGlobal("fetch", async () => { throw new TypeError("offline"); });
    await expect(loadCompanyData()).rejects.toMatchObject({ kind: "network" });
  });
});
