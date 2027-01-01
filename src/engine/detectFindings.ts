import { isRecord } from "../data/normalizeFiling";
import { formatExactMoney, formatMoney, formatPercent, roughPercent } from "../utils/currency";
import { displayYear, formatDate, isDayFirst } from "../utils/dates";
import { REVENUE_REVIEW_THRESHOLDS } from "./config";
import type { DeduplicationResult } from "./deduplicateFilings";
import { isUnusual, type UnitClue } from "./findUnitClues";
import { changeInWords, list, unitWord } from "./plainLanguage";
import type { DataFinding, Evidence, FinancialYearRow, IssueCode, NormalizedFiling, YearResolution } from "./types";

const evidence = (filing: NormalizedFiling, label: string, value: string): Evidence => ({
  label, value, filingId: filing.ref, sourceIndex: filing.sourceIndex,
});
const refs = (filings: NormalizedFiling[]) => [...new Set(filings.map((filing) => filing.ref))];
const years = (filings: NormalizedFiling[]) =>
  [...new Set(filings.flatMap((filing) => (filing.financialYear ? [filing.financialYear] : [])))];
const rawText = (value: unknown) => (typeof value === "string" ? value : (JSON.stringify(value) ?? "not given"));

/** Revenue as filed, followed by how this page writes it when that looks different. */
function describeRevenue({ account }: NormalizedFiling): string {
  if (!account) return "not available";
  const filed = `${rawText(account.revenueRaw)} ${rawText(account.unitRaw)}`;
  if (account.revenueInr === null) return filed;
  const shown = formatExactMoney(account.revenueInr);
  return shown === `₹${rawText(account.revenueRaw)} ${account.unit && unitWord(account.unit)}` ? filed : `${filed} (${shown})`;
}

export function detectFindings(input: {
  dedup: DeduplicationResult;
  resolutions: ReadonlyMap<string, YearResolution>;
  series: FinancialYearRow[];
  unitClues: ReadonlyMap<string, UnitClue>;
}): DataFinding[] {
  const { dedup, resolutions, series, unitClues } = input;
  return [
    ...mixedUnitFindings(dedup.distinct),
    ...mixedDateFindings(dedup),
    ...conflictFindings(dedup),
    ...yearFindings(resolutions),
    ...movementFindings(series, resolutions, unitClues),
    ...loanFindings(dedup),
    ...missingYearFindings(series, resolutions),
    ...missingReturnFindings(series, dedup.distinct),
    ...issueFindings(dedup.distinct),
    ...lookalikeFindings(dedup),
    ...duplicateFindings(dedup),
  ];
}

/** Groups filings by how something in them is written, in the order each way first appears. */
function groupBy<Key>(filings: NormalizedFiling[], keyOf: (filing: NormalizedFiling) => Key): Array<[Key, NormalizedFiling[]]> {
  const groups = new Map<Key, NormalizedFiling[]>();
  for (const filing of filings) {
    const group = groups.get(keyOf(filing));
    if (group) group.push(filing);
    else groups.set(keyOf(filing), [filing]);
  }
  return [...groups];
}

function mixedUnitFindings(distinct: NormalizedFiling[]): DataFinding[] {
  const groups = groupBy(distinct.filter(({ account }) => account?.unit && account.revenueInr !== null), ({ account }) => account?.unit);
  if (groups.length < 2) return [];
  const examples = groups.flatMap(([, [first]]) => (first ? [first] : []));
  return [{
    id: "MIXED_UNITS",
    code: "MIXED_UNITS",
    severity: "info",
    title: `Accounts were filed in ${groups.length} different units`,
    explanation: `The accounts give amounts in ${list(groups.map(([unit, { length }]) => `${unit} (${length} ${length === 1 ? "filing" : "filings"})`))}.`,
    whyItMatters: "The bare numbers cannot be compared. ₹1 lakh is ₹1,00,000, and ₹1 crore is ₹100 lakh.",
    rule: "Accounts that state more than one unit.",
    handling: "Every amount was converted to rupees before comparing years. The amount and unit as filed are still shown under Filings.",
    uncertainty: "Each unit was taken as stated. The data cannot prove that a stated unit is right.",
    affectedFilingIds: refs(examples),
    affectedFinancialYears: years(examples),
    evidence: examples.map((filing) => evidence(filing, `Revenue as filed, ${displayYear(filing.financialYear ?? "")}`, describeRevenue(filing))),
    recommendedReview: "Check the unit before comparing amounts from the original filings.",
    treatment: "informational",
  }];
}

function mixedDateFindings({ distinct, duplicateGroups }: DeduplicationResult): DataFinding[] {
  const dated = [...distinct, ...duplicateGroups.flatMap((group) => group.duplicates)].filter((filing) => filing.filedDate);
  const groups = groupBy(dated, (filing) => isDayFirst(filing.filedRaw));
  if (groups.length < 2) return [];
  const examples = groups.flatMap(([, [first]]) => (first ? [first] : []));
  const describe = ([dayFirst, { length }]: [boolean, NormalizedFiling[]]) =>
    `${length} ${length === 1 ? "record puts" : "records put"} the ${dayFirst ? "day" : "year"} first`;
  return [{
    id: "MIXED_DATE_STYLES",
    code: "MIXED_DATE_STYLES",
    severity: "info",
    title: "Filing dates were written in 2 different ways",
    explanation: `${groups.map(describe).join(", and ")}.`,
    whyItMatters: "Dates in different styles can sort in the wrong order, and two copies of one filing can look different.",
    rule: "Filing dates written in more than one style.",
    handling: "Every date was read into one style before sorting and comparing. The date as supplied is still shown under Filings.",
    uncertainty: "Nothing for these dates, because each one can only mean one day.",
    affectedFilingIds: refs(examples),
    affectedFinancialYears: years(examples),
    evidence: examples.map((filing) => evidence(filing, isDayFirst(filing.filedRaw) ? "Day first" : "Year first",
      `${rawText(filing.filedRaw)} (${formatDate(filing.filedDate ?? "")})`)),
    recommendedReview: "Check which part of a date comes first before comparing the original filings.",
    treatment: "informational",
  }];
}

function duplicateFindings({ duplicateGroups }: DeduplicationResult): DataFinding[] {
  return duplicateGroups.map(({ canonical, duplicates }) => {
    const all = [canonical, ...duplicates];
    return {
      id: `DUPLICATE_FILING:${canonical.ref}`,
      code: "DUPLICATE_FILING",
      severity: "info",
      title: `The same filing appears ${all.length === 2 ? "twice" : `${all.length} times`}`,
      explanation: `Filing ${canonical.ref} is in the data ${all.length === 2 ? "twice" : `${all.length} times`}. The details match once dates and units are written the same way.`,
      whyItMatters: "Counting it more than once could distort the totals.",
      rule: "Records with the same filing number and the same content, after dates and amounts are written one way.",
      handling: `Record ${canonical.sourceIndex + 1} is used. ${list(duplicates.map((filing) => `Record ${filing.sourceIndex + 1}`))} ${duplicates.length === 1 ? "is" : "are"} marked as a duplicate and not counted again. All are still listed under Filings.`,
      uncertainty: "The data does not say why it was recorded more than once.",
      affectedFilingIds: refs(all),
      affectedFinancialYears: years(all),
      evidence: all.map((filing) =>
        evidence(filing, `Record ${filing.sourceIndex + 1}, filing date as given`, rawText(filing.filedRaw))),
      recommendedReview: "Confirm that the filing was submitted once and only recorded twice.",
      treatment: "excluded_duplicate",
    };
  });
}

function lookalikeFindings({ lookalikeGroups }: DeduplicationResult): DataFinding[] {
  return lookalikeGroups.map((group) => ({
    id: `POSSIBLE_DUPLICATE:${group[0]?.sourceIndex}`,
    code: "POSSIBLE_DUPLICATE",
    severity: "warning",
    title: `${list(refs(group))} may be the same filing`,
    explanation: "These filings have different numbers, but everything else in them is the same.",
    whyItMatters: "If they are one filing, the same event or amount is being shown more than once.",
    rule: "Filings with different numbers but the same date and content.",
    handling: "They are treated as separate filings, because their numbers differ.",
    uncertainty: "The data does not show whether they are copies or separate filings.",
    affectedFilingIds: refs(group),
    affectedFinancialYears: years(group),
    evidence: group.map((filing) => evidence(filing, `Record ${filing.sourceIndex + 1}`, filing.form)),
    recommendedReview: "Compare the original filings.",
    treatment: "review_required",
  }));
}

function conflictFindings({ conflictGroups }: DeduplicationResult): DataFinding[] {
  return conflictGroups.map((group) => ({
    id: `FILING_ID_CONFLICT:${group[0]?.ref}`,
    code: "FILING_ID_CONFLICT",
    severity: "critical",
    title: `${group[0]?.ref} is used by records with different content`,
    explanation: "Records that share a filing ID do not say the same thing.",
    whyItMatters: "Using the wrong record would put wrong figures in the story.",
    rule: "Records with the same filing number but different content.",
    handling: "None of these records is used in the figures.",
    uncertainty: "The data does not show which record is correct.",
    affectedFilingIds: refs(group),
    affectedFinancialYears: years(group),
    evidence: group.map((filing) => evidence(filing, `Record ${filing.sourceIndex + 1}`, rawText(filing.raw))),
    recommendedReview: "Check the original filing to see which record is correct.",
    treatment: "review_required",
  }));
}

function yearFindings(resolutions: ReadonlyMap<string, YearResolution>): DataFinding[] {
  const findings: DataFinding[] = [];
  for (const { financialYear, selected, superseded, candidates, status, reason } of resolutions.values()) {
    if (selected?.account?.isRevised) {
      findings.push({
        id: `REVISED_ACCOUNT:${financialYear}`,
        code: "REVISED_ACCOUNT",
        severity: "info",
        title: `The accounts for ${displayYear(financialYear)} were revised later`,
        explanation: superseded.length
          ? `The company filed accounts for this year more than once. Filing ${selected.ref} is marked "Revised".`
          : `${selected.ref} is marked as revised, but the original filing is not in the supplied data.`,
        whyItMatters: "The versions can show different figures, so only one should be used.",
        rule: "An accounts filing whose note starts with “Revised”. A later date alone is not enough.",
        handling: superseded.length
          ? `This page uses ${selected.ref}. The earlier version, ${refs(superseded).join(", ")}, is still listed under Filings.`
          : `This page uses ${selected.ref}.`,
        uncertainty: "The filing does not say why the figures changed.",
        affectedFilingIds: refs([selected, ...superseded]),
        affectedFinancialYears: [financialYear],
        evidence: [
          evidence(selected, "Revenue in the revised filing", describeRevenue(selected)),
          ...superseded.map((filing) => evidence(filing, "Revenue in the earlier filing", describeRevenue(filing))),
        ],
        recommendedReview: "Check why the accounts were revised if the difference matters to you.",
        treatment: "superseded",
      });
    } else if (status === "ambiguous") {
      findings.push({
        id: `AMBIGUOUS_ACCOUNTS:${financialYear}`,
        code: "AMBIGUOUS_ACCOUNTS",
        severity: "critical",
        title: `The accounts for ${displayYear(financialYear)} do not agree`,
        explanation: reason,
        whyItMatters: "Picking the wrong version would give a wrong figure for the year.",
        rule: "Several accounts for one year, without exactly one marked “Revised”.",
        handling: "No figure is shown for this year.",
        uncertainty: "The data does not say which version is final.",
        affectedFilingIds: refs(candidates),
        affectedFinancialYears: [financialYear],
        evidence: candidates.map((filing) => evidence(filing, "Reported revenue", describeRevenue(filing))),
        recommendedReview: "Find out which filing is the final version.",
        treatment: "review_required",
      });
    }
  }
  return findings;
}

function missingYearFindings(
  series: FinancialYearRow[],
  resolutions: ReadonlyMap<string, YearResolution>,
): DataFinding[] {
  let previous: NormalizedFiling[] = [];
  return series.flatMap((row, index): DataFinding[] => {
    if (row.status !== "missing") {
      previous = nearestFilings(resolutions, row);
      return [];
    }
    const nextRow = series.slice(index + 1).find((later) => later.status !== "missing");
    const next = nextRow ? nearestFilings(resolutions, nextRow) : [];
    return [{
      id: `MISSING_FINANCIAL_YEAR:${row.financialYear}`,
      code: "MISSING_FINANCIAL_YEAR",
      severity: "warning",
      title: `There are no accounts for ${displayYear(row.financialYear)}`,
      explanation: "The data has accounts before and after this year, but none for the year itself.",
      rule: "A year with no accounts, between years that have them.",
      whyItMatters: "Revenue and profit for the year are unknown, and the next year has nothing to be compared with.",
      handling: "The year is shown as a gap, never as zero. Nothing was estimated.",
      uncertainty: "The accounts may never have been filed, or may only be missing from this data.",
      affectedFilingIds: [],
      affectedFinancialYears: [row.financialYear],
      evidence: [
        ...previous.map((filing) => evidence(filing, "Accounts before the gap", displayYear(filing.financialYear ?? ""))),
        ...next.map((filing) => evidence(filing, "Accounts after the gap", displayYear(filing.financialYear ?? ""))),
      ],
      recommendedReview: "Check whether accounts were filed for this year but left out of the dataset.",
      treatment: "review_required",
    }];
  });
}

/** Years without an annual return, reported once. Skipped when the data has no annual returns at all. */
function missingReturnFindings(series: FinancialYearRow[], distinct: NormalizedFiling[]): DataFinding[] {
  const returns = distinct.filter((filing) => filing.form === "Annual return" && filing.financialYear);
  const covered = new Set(returns.map((filing) => filing.financialYear));
  const missing = series.map((row) => row.financialYear).filter((year) => !covered.has(year));
  if (!returns.length || !missing.length) return [];
  return [{
    id: "MISSING_ANNUAL_RETURNS",
    code: "MISSING_ANNUAL_RETURNS",
    severity: "info",
    title: `${missing.length} of ${series.length} years have no annual return`,
    explanation: `There is no annual return for ${list(missing.map(displayYear))}.`,
    rule: "A year in the accounts period with no annual return.",
    whyItMatters: "Annual returns say how many shareholders there were, so changes in ownership can go unseen.",
    handling: "Shareholder numbers are shown only for years with an annual return. Nothing was estimated.",
    uncertainty: "The returns may never have been filed, or may only be missing from this data.",
    affectedFilingIds: [],
    affectedFinancialYears: missing,
    evidence: returns.map((filing) => evidence(filing, "Annual return present", displayYear(filing.financialYear ?? ""))),
    recommendedReview: "Check whether annual returns were filed for the other years.",
    treatment: "review_required",
  }];
}

function nearestFilings(resolutions: ReadonlyMap<string, YearResolution>, row: FinancialYearRow): NormalizedFiling[] {
  const resolution = resolutions.get(row.financialYear);
  return resolution?.selected ? [resolution.selected] : (resolution?.candidates ?? []);
}

function movementFindings(
  series: FinancialYearRow[],
  resolutions: ReadonlyMap<string, YearResolution>,
  unitClues: ReadonlyMap<string, UnitClue>,
): DataFinding[] {
  return series.flatMap((row, index): DataFinding[] => {
    const growth = row.revenueGrowthPct.value;
    const before = series[index - 1];
    if (growth === null || !before) return [];
    if (!isUnusual(growth)) return [];
    const { decreasePct, increasePct } = REVENUE_REVIEW_THRESHOLDS;
    const current = resolutions.get(row.financialYear)?.selected;
    const previous = resolutions.get(before.financialYear)?.selected;
    if (!current || !previous) return [];
    const ownClue = unitClues.get(row.financialYear);
    const earlierClue = unitClues.get(before.financialYear);
    const clue = ownClue ?? earlierClue;
    const threshold = growth < 0 ? decreasePct : increasePct;
    return [{
      id: `UNUSUAL_REVENUE_MOVEMENT:${row.financialYear}`,
      code: "UNUSUAL_REVENUE_MOVEMENT",
      severity: "warning",
      title: `Revenue ${changeInWords(growth)} in ${displayYear(row.financialYear)}`,
      explanation: `Reported revenue ${growth < 0 ? "fell" : "rose"} ${formatPercent(Math.abs(growth))} from ${displayYear(before.financialYear)}.`,
      rule: `A ${growth < 0 ? "fall" : "rise"} in revenue of ${roughPercent(threshold)} or more from the year before.`,
      whyItMatters: "A change this large can be real, or it can come from a mistake in the filing. It affects how you read the whole trend.",
      handling: "The figures are shown exactly as filed. Nothing was corrected.",
      uncertainty: movementUncertainty(ownClue, earlierClue, row),
      affectedFilingIds: refs([previous, current]),
      affectedFinancialYears: [before.financialYear, row.financialYear],
      evidence: [
        evidence(previous, `Revenue as filed, ${displayYear(before.financialYear)}`, describeRevenue(previous)),
        evidence(current, `Revenue as filed, ${displayYear(row.financialYear)}`, describeRevenue(current)),
      ],
      recommendedReview: clue
        ? `Open the original ${displayYear(clue.financialYear)} accounts and check which unit the amounts are in.`
        : "Check the amounts and their stated units against the original filings.",
      treatment: "review_required",
    }];
  });
}

function movementUncertainty(own: UnitClue | undefined, earlier: UnitClue | undefined, row: FinancialYearRow): string {
  if (own) {
    return `The filing gives its amounts in ${unitWord(own.filedUnit)}. If they were meant to be in ${unitWord(own.otherUnit)}, revenue would be ${formatMoney(own.revenueInr)}, which fits the years before and after. The filings do not show which is right.`;
  }
  if (earlier) {
    return `The rise is measured from the very low ${displayYear(earlier.financialYear)} figure, which may be in the wrong unit. If so, revenue for ${displayYear(row.financialYear)} may not be unusual at all.`;
  }
  return "The filings give no reason for the change.";
}

/**
 * Finds filings dated before both neighbours in filing-number order. Numbers need not follow dates, so this is only a hint.
 * Sorted once for all filings, so the cost stays close to linear.
 */
function datesOutOfStep(filings: NormalizedFiling[]): Map<NormalizedFiling, string> {
  const numbered = filings
    .flatMap((filing) => {
      const digits = /^\D*(\d+)$/.exec(filing.id ?? "")?.[1];
      return digits && filing.filedDate ? [{ filing, number: Number(digits), date: filing.filedDate }] : [];
    })
    .sort((a, b) => a.number - b.number);
  const hints = new Map<NormalizedFiling, string>();
  numbered.forEach(({ filing, date }, index) => {
    const before = numbered[index - 1]?.date;
    const after = numbered[index + 1]?.date;
    if (!before || !after || date >= before || date >= after) return;
    hints.set(filing, ` The number ${filing.ref} also falls between filings dated ${formatDate(before)} and ${formatDate(after)}, so its own date is worth checking.`);
  });
  return hints;
}

function loanFindings({ distinct, conflictGroups }: DeduplicationResult): DataFinding[] {
  const conflicting = new Set(conflictGroups.flat().map((filing) => filing.sourceIndex));
  const registrations = new Map<string, NormalizedFiling[]>();
  const repayments: Array<{ key: string; filing: NormalizedFiling }> = [];
  for (const filing of distinct) {
    const { raw } = filing;
    if (!filing.filedDate || conflicting.has(filing.sourceIndex) || !isRecord(raw)) continue;
    if (typeof raw.lender !== "string" || typeof raw.amount_inr !== "number") continue;
    const key = `${raw.lender.trim().toLowerCase()}|${raw.amount_inr}`;
    if (filing.form === "Loan repaid") repayments.push({ key, filing });
    if (filing.form === "Loan registered") {
      const group = registrations.get(key);
      if (group) group.push(filing);
      else registrations.set(key, [filing]);
    }
  }

  const outOfStep = repayments.length ? datesOutOfStep(distinct) : new Map<NormalizedFiling, string>();
  return repayments.flatMap(({ key, filing: repayment }): DataFinding[] => {
    const repaidOn = repayment.filedDate;
    const matches = registrations.get(key) ?? [];
    // An earlier matching registration would explain the repayment.
    if (!repaidOn || matches.length === 0 || matches.some(({ filedDate }) => filedDate !== null && filedDate <= repaidOn)) {
      return [];
    }
    return [{
      id: `LOAN_EVENT_CHRONOLOGY:${repayment.sourceIndex}`,
      code: "LOAN_EVENT_CHRONOLOGY",
      severity: "warning",
      title: "A loan repayment was filed before a matching loan",
      explanation: `Two filings name the same lender and the same amount, but the repayment was filed first.${outOfStep.get(repayment) ?? ""}`,
      whyItMatters: "It may change whether the company still owes money.",
      rule: "A repayment filed before every loan with the same lender and amount.",
      handling: "Both filings are shown as they are, in the order they were filed.",
      uncertainty: "The data does not show whether they concern the same loan. Filing dates can also differ from the dates things happened.",
      affectedFilingIds: refs([repayment, ...matches]),
      affectedFinancialYears: [],
      evidence: [repayment, ...matches].map((filing) =>
        evidence(filing, `${filing.form}, filing date`, filing.filedDate ? formatDate(filing.filedDate) : "not available")),
      recommendedReview: "Check the original loan documents to see whether these filings are related.",
      treatment: "review_required",
    }];
  });
}

const ISSUE_TEXT: Record<IssueCode, { title: string; effect: string }> = {
  DATE_UNPARSEABLE: { title: "has a filing date that cannot be read", effect: "It is kept, but left out of the year-by-year story." },
  UNIT_UNKNOWN: { title: "has no supported currency unit", effect: "Its amounts are kept as filed, but not used in the financial figures." },
  FILING_INCOMPLETE: { title: "has missing or invalid fields", effect: "It is kept, and only the affected fields are left out of the analysis." },
  FORM_UNKNOWN: { title: "has an unsupported filing type", effect: "It is listed under Filings, but not interpreted." },
};

function issueFindings(filings: NormalizedFiling[]): DataFinding[] {
  return filings.flatMap((filing) => {
    const codes = [...new Set(filing.issues.map((issue) => issue.code))];
    return codes.map((code): DataFinding => {
      const issues = filing.issues.filter((issue) => issue.code === code);
      return {
        id: `${code}:${filing.sourceIndex}`,
        code,
        severity: "warning",
        title: `${filing.ref} ${ISSUE_TEXT[code].title}`,
        explanation: issues.map((issue) => issue.message).join(" "),
        whyItMatters: "Part of this filing cannot be used in the story.",
        rule: "Each record is checked for the fields, dates and units its filing type needs.",
        handling: ISSUE_TEXT[code].effect,
        uncertainty: "The data does not show what the correct value is.",
        affectedFilingIds: [filing.ref],
        affectedFinancialYears: years([filing]),
        evidence: issues.map((issue) =>
          evidence(filing, issue.field, rawText(isRecord(filing.raw) ? filing.raw[issue.field] : filing.raw))),
        recommendedReview: "Compare this record with the original filing.",
        treatment: "review_required",
      };
    });
  });
}
