import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildCompanyViewModel } from "../../src/engine/buildCompanyViewModel";
import type { FindingCode } from "../../src/engine/types";
import { readSource, sourceText } from "../fixtures";

const source = readSource();
const model = buildCompanyViewModel(source);
const byCode = (code: FindingCode) => model.findings.filter((finding) => finding.code === code);
const year = (financialYear: string) => model.financials.find((row) => row.financialYear === financialYear);

describe("source preservation", () => {
  it("keeps the supplied file byte for byte", () => {
    expect(createHash("sha256").update(sourceText).digest("hex")).toBe(
      "ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c");
  });

  it("keeps all 19 records unchanged and in order", () => {
    expect(model.register).toHaveLength(19);
    expect(model.register.map((entry) => entry.raw)).toEqual(readSource().filings);
    expect(source).toEqual(readSource());
    expect(model.summary).toMatchObject({ rawFilingCount: 19, distinctFilingCount: 18, recordsWithIssues: 0 });
  });
});

describe("financial series", () => {
  // Reference values from section 2.2 of the development plan, in lakhs.
  const L = 100_000;
  it.each([
    ["2016-17", 18.4, -3.1, "S1014"],
    ["2017-18", 96.4, 4.1, "S1042"],
    ["2018-19", 214.7, 18.2, "S1081"],
    ["2019-20", 198.3, -22.6, "S1129"],
    ["2021-22", 412.9, 29.8, "S1171"],
    ["2022-23", 638, 54, "S1204"],
    ["2023-24", 8.91, 0.77, "S1239"],
    ["2024-25", 1124.6, 102.3, "S1266"],
  ])("reports FY %s", (financialYear, revenue, profit, filingId) => {
    const row = year(financialYear);
    expect(row).toMatchObject({ status: "reported", selectedFilingId: filingId });
    expect(row?.revenueInr).toBeCloseTo(revenue * L, 2);
    expect(row?.profitInr).toBeCloseTo(profit * L, 2);
    expect(row?.marginPct.value).toBeCloseTo((profit / revenue) * 100, 8);
  });

  it("has nine ordered years with FY 2020-21 as a gap", () => {
    expect(model.financials.map((row) => row.financialYear)).toEqual([
      "2016-17", "2017-18", "2018-19", "2019-20", "2020-21", "2021-22", "2022-23", "2023-24", "2024-25"]);
    expect(year("2020-21")).toMatchObject({ status: "missing", revenueInr: null, profitInr: null, selectedFilingId: null });
  });

  it("does not calculate growth into or across the gap", () => {
    expect(year("2020-21")?.revenueGrowthPct.value).toBeNull();
    expect(year("2021-22")?.revenueGrowthPct.value).toBeNull();
    expect(year("2022-23")?.revenueGrowthPct.value).toBeCloseTo((638 / 412.9 - 1) * 100, 6);
  });

  it("marks the duplicate and superseded filings", () => {
    const statuses = (id: string) => model.register.filter((entry) => entry.id === id).map((entry) => entry.status);
    expect(statuses("S1081")).toEqual(["used", "duplicate"]);
    expect(statuses("S1166")).toEqual(["superseded"]);
    expect(statuses("S1171")).toEqual(["used"]);
  });
});

describe("findings", () => {
  it("reports each expected issue once and nothing else", () => {
    expect(model.findings.map((finding) => finding.id).sort()).toEqual([
      "DUPLICATE_FILING:S1081",
      "LOAN_EVENT_CHRONOLOGY:14",
      "MISSING_ANNUAL_RETURNS",
      "MISSING_FINANCIAL_YEAR:2020-21",
      "MIXED_DATE_STYLES",
      "MIXED_UNITS",
      "REVISED_ACCOUNT:2021-22",
      "UNUSUAL_REVENUE_MOVEMENT:2023-24",
      "UNUSUAL_REVENUE_MOVEMENT:2024-25",
    ]);
  });

  it("cites the right filings", () => {
    expect(byCode("REVISED_ACCOUNT")[0]?.affectedFilingIds).toEqual(["S1171", "S1166"]);
    expect(byCode("UNUSUAL_REVENUE_MOVEMENT").map((finding) => finding.affectedFilingIds)).toEqual([
      ["S1204", "S1239"], ["S1239", "S1266"]]);
    expect(byCode("LOAN_EVENT_CHRONOLOGY")[0]?.affectedFilingIds).toEqual(["S1190", "S1102"]);
    expect(byCode("DUPLICATE_FILING")[0]?.evidence.map((item) => item.value)).toEqual(["29/10/2019", "2019-10-29"]);
    expect(byCode("MISSING_FINANCIAL_YEAR")[0]?.evidence.map((item) => item.filingId)).toEqual(["S1129", "S1171"]);
  });

  it("says that units and date styles were mixed, and how that was handled", () => {
    const [units] = byCode("MIXED_UNITS");
    expect(units?.explanation).toBe("The accounts give amounts in rupees (1 filing), lakhs (7 filings) and crores (1 filing).");
    expect(units?.evidence.map((item) => [item.filingId, item.value])).toEqual([
      ["S1014", "1840000 rupees (₹18.4 lakh)"], ["S1042", "96.4 lakhs"], ["S1204", "6.38 crores"]]);
    const [dates] = byCode("MIXED_DATE_STYLES");
    expect(dates?.explanation).toBe("18 records put the year first, and 1 record puts the day first.");
    expect(dates?.evidence.map((item) => item.value)).toEqual(["2016-07-11 (11 Jul 2016)", "29/10/2019 (29 Oct 2019)"]);
    expect([units, dates].map((finding) => finding?.treatment)).toEqual(["informational", "informational"]);
  });

  it("does not claim the loan filings concern the same loan", () => {
    expect(byCode("LOAN_EVENT_CHRONOLOGY")[0]?.uncertainty).toContain("does not show whether they concern the same loan");
  });

  it("has real evidence behind every finding, metric and story sentence", () => {
    const ids = new Set(source.filings.map((filing) => filing.id));
    const cited = [
      ...model.findings.map((finding) => finding.evidence.map((item) => item.filingId)),
      ...model.metrics.map((metric) => metric.filingIds),
      ...model.overview.beats.map((beat) => beat.filingIds),
    ];
    for (const group of cited) {
      expect(group.length).toBeGreaterThan(0);
      for (const id of group) expect(ids).toContain(id);
    }
  });
});

it("points out that FY 2023-24 may be in the wrong unit, and leaves the figure alone", () => {
  expect(year("2023-24")).toMatchObject({ revenueInr: 891_000, profitInr: 77_000 });
  const [fall, rise] = byCode("UNUSUAL_REVENUE_MOVEMENT");
  expect(fall?.uncertainty).toContain("If they were meant to be in crore, revenue would be ₹8.91 crore");
  expect(fall?.uncertainty).toContain("do not show which is right");
  expect(rise?.uncertainty).toContain("measured from the very low 2023–24 figure");
  expect(model.overview.caution).toEqual({ text: expect.stringContaining("Check 2023–24 first"), findingId: fall?.id });
});

it("reports the years without an annual return, and the loan filing number that is out of step", () => {
  expect(byCode("MISSING_ANNUAL_RETURNS")[0]).toMatchObject({
    title: "6 of 9 years have no annual return",
    affectedFinancialYears: ["2018-19", "2019-20", "2020-21", "2021-22", "2023-24", "2024-25"],
  });
  expect(byCode("LOAN_EVENT_CHRONOLOGY")[0]?.explanation).toContain("S1190 also falls between filings dated 15 Dec 2022 and 29 Oct 2023");
});

it("explains every finding in full", () => {
  for (const finding of model.findings) {
    const { title, explanation, whyItMatters, rule, handling, uncertainty, recommendedReview } = finding;
    for (const text of [title, explanation, whyItMatters, rule, handling, uncertainty, recommendedReview]) {
      expect(text, finding.id).toMatch(/\w.{8,}/);
      expect(text, finding.id).not.toMatch(/undefined|null|NaN/);
    }
  }
  expect(new Set(model.findings.map((finding) => finding.id)).size).toBe(model.findings.length);
});

it("says which copy of a duplicate is used", () => {
  expect(byCode("DUPLICATE_FILING")[0]?.handling).toMatch(/^Record 7 is used\. Record 8 is marked as a duplicate/);
});

describe("timeline", () => {
  it("has one dated event per distinct filing, in order", () => {
    const dates = model.timeline.dated.map((event) => event.filedDate);
    expect(dates).toHaveLength(18);
    expect(dates).toEqual([...dates].sort());
    expect(model.timeline.undated).toEqual([]);
    expect(new Set(model.timeline.dated.map((event) => event.form)).size).toBe(8);
  });

  it("keeps the two same-day director changes separate", () => {
    const sameDay = model.timeline.dated.filter((event) => event.filedDate === "2020-12-02");
    expect(sameDay.map((event) => event.title)).toEqual(["Arvind Rao left as a director", "Farah Khan joined as a director"]);
  });
});

describe("story", () => {
  const text = [
    model.overview.headline, ...model.overview.beats.map((beat) => beat.text), model.overview.revenueInsight, model.overview.profitInsight,
    ...model.years.flatMap((chapter) => [chapter.headline, ...chapter.details]),
    ...model.findings.flatMap((finding) => [finding.title, finding.explanation, finding.whyItMatters, finding.handling, finding.uncertainty]),
  ].join("\n");

  it("is stable and cautious", () => {
    expect(model.overview).toMatchInlineSnapshot(`
      {
        "beats": [
          {
            "filingIds": [
              "S1001",
              "S1014",
            ],
            "text": "The company was set up with ₹1 lakh of capital, in papers filed on 11 Jul 2016. Its first directors were Meera Joshi and Arvind Rao. Its first accounts, for 2016–17, show revenue of ₹18.4 lakh and a loss of ₹3.1 lakh.",
            "title": "How it started",
          },
          {
            "filingIds": [
              "S1204",
              "S1239",
              "S1077",
              "S1129",
              "S1130",
              "S1131",
            ],
            "text": "Reported revenue fell 98.6% in 2023–24, to ₹8.91 lakh. That figure may be in the wrong unit: ₹8.91 crore would fit the years around it. The company raised ₹45 lakh by issuing shares. Its largest reported loss was ₹22.6 lakh, in 2019–20. Arvind Rao left the board and Farah Khan joined it.",
            "title": "What changed",
          },
          {
            "filingIds": [
              "S1266",
            ],
            "text": "The latest accounts, for 2024–25, show a profit of ₹1.02 crore. Revenue rose to about 126 times the year before. That jump is measured from the very low 2023–24 figure, so check that year first.",
            "title": "Where it stands",
          },
        ],
        "caution": {
          "findingId": "UNUSUAL_REVENUE_MOVEMENT:2023-24",
          "text": "Check 2023–24 first: its figures may be in crore, not lakh",
        },
        "headline": "Reported revenue went from ₹18.4 lakh in 2016–17 to ₹11.25 crore in 2024–25.",
        "profitInsight": "2 of 8 years with accounts show a loss: 2016–17 and 2019–20.",
        "revenueInsight": "Revenue grew in 4 of the 6 years that can be compared.",
      }
    `);
    expect(model.years.map((chapter) => [chapter.financialYear, chapter.headline, chapter.details.join(" ")].join(" | "))).toMatchInlineSnapshot(`
      [
        "2016-17 | The first accounts show a loss | It lost ₹16.85 for every ₹100 of revenue. The annual return lists 2 shareholders.",
        "2017-18 | Revenue more than doubles | Revenue rose to about 5 times the year before, from ₹18.4 lakh. It kept ₹4.25 of every ₹100 of revenue as profit. The annual return lists 2 shareholders.",
        "2018-19 | Revenue more than doubles | Revenue grew 122.7%, from ₹96.4 lakh. It kept ₹8.48 of every ₹100 of revenue as profit.",
        "2019-20 | Revenue falls 7.6% and the company makes a loss | Revenue fell 7.6%, from ₹2.15 crore. It lost ₹11.40 for every ₹100 of revenue.",
        "2020-21 | No accounts for this year | The supplied filings have no accounts for this year, so its revenue and profit are unknown.",
        "2021-22 | Accounts are available again | There is no figure for 2020–21 to compare it with. It kept ₹7.22 of every ₹100 of revenue as profit. The accounts were filed again as revised. These figures come from the revised filing, S1171.",
        "2022-23 | Revenue grows 54.5% | Revenue grew 54.5%, from ₹4.13 crore. It kept ₹8.46 of every ₹100 of revenue as profit. The annual return lists 5 shareholders, up from 2 in 2017–18.",
        "2023-24 | Reported revenue drops sharply | Revenue fell 98.6%, from ₹6.38 crore. It kept ₹8.64 of every ₹100 of revenue as profit. The filing gives its amounts in lakh. In crore, they would fit the years around them.",
        "2024-25 | Reported revenue jumps sharply | Revenue rose to about 126 times the year before, from ₹8.91 lakh. It kept ₹9.10 of every ₹100 of revenue as profit.",
      ]
    `);
    expect(text).not.toMatch(/fraud|insolven|typo|because of|thanks to|due to/i);
    expect(buildCompanyViewModel(readSource())).toEqual(model);
  });

  it("places every distinct filing in exactly one year", () => {
    const placed = model.years.flatMap((chapter) => [...chapter.events, ...chapter.filings]).map((event) => event.sourceIndex);
    expect(placed.sort((a, b) => a - b)).toEqual(model.timeline.dated.map((event) => event.sourceIndex).sort((a, b) => a - b));
    expect(model.unplaced).toEqual([]);
  });

  it("shows the year without accounts as unknown", () => {
    const gap = model.years.find((chapter) => chapter.financialYear === "2020-21");
    expect(gap).toMatchObject({ status: "missing", revenueInr: null, profitInr: null });
    expect(gap?.events.map((event) => event.filingId)).toEqual(["S1130", "S1131"]);
  });
});

it("shows the latest metrics", () => {
  expect(model.metrics.map(({ key, financialYear, filingIds }) => [key, financialYear, filingIds])).toEqual([
    ["revenue", "2024-25", ["S1266"]], ["profit", "2024-25", ["S1266"]], ["margin", "2024-25", ["S1266"]]]);
});
