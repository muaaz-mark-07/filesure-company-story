import { isRecord } from "../data/normalizeFiling";
import { formatCount, formatMoney, roughPercent } from "../utils/currency";
import { displayYear, financialYearOfDate, financialYearStart } from "../utils/dates";
import type { UnitClue } from "./findUnitClues";
import { changeInWords, perHundred, unitWord } from "./plainLanguage";
import type { DataFinding, FinancialYearRow, RegisterEntry, TimelineEvent, YearChapter } from "./types";

/** Forms that describe a whole financial year. Everything else is an event, placed by its filing date. */
const YEARLY_FORMS = new Set(["Accounts", "Annual return"]);

/** One chapter per financial year that has accounts, a gap between accounts, or a dated event. The rest cannot be placed. */
export function buildYearStory(
  series: FinancialYearRow[],
  register: RegisterEntry[],
  timeline: TimelineEvent[],
  findings: DataFinding[],
  unitClues: ReadonlyMap<string, UnitClue>,
): { years: YearChapter[]; unplaced: TimelineEvent[] } {
  const entries = new Map(register.map((entry) => [entry.sourceIndex, entry]));
  const events = new Map<string, TimelineEvent[]>();
  const yearly = new Map<string, TimelineEvent[]>();
  const put = (map: Map<string, TimelineEvent[]>, year: string, event: TimelineEvent) => {
    const group = map.get(year);
    if (group) group.push(event);
    else map.set(year, [event]);
  };
  for (const event of timeline) {
    const reportedYear = entries.get(event.sourceIndex)?.financialYear;
    if (YEARLY_FORMS.has(event.form)) {
      if (reportedYear) put(yearly, reportedYear, event);
    } else if (event.filedDate) put(events, financialYearOfDate(event.filedDate), event);
  }

  const rows = new Map(series.map((row) => [row.financialYear, row]));
  const years = [...new Set([...rows.keys(), ...events.keys(), ...yearly.keys()])]
    .sort((a, b) => financialYearStart(a) - financialYearStart(b));
  const firstReported = series.find((row) => row.revenueInr !== null)?.financialYear;

  const shareholders = new Map([...shareholderNotes(years, yearly, entries)].map(([year, note]) => [year, [note]]));
  const chapters = years.map((financialYear): YearChapter => {
    const row = rows.get(financialYear);
    const index = row ? series.indexOf(row) : -1;
    const filings = yearly.get(financialYear) ?? [];
    return {
      financialYear,
      status: row?.status ?? "missing",
      headline: headline(row, financialYear === firstReported, findings),
      details: [...details(row, series[index - 1]), ...unitClue(unitClues.get(financialYear)), ...revision(financialYear, findings), ...(shareholders.get(financialYear) ?? [])],
      revenueInr: row?.revenueInr ?? null,
      profitInr: row?.profitInr ?? null,
      events: events.get(financialYear) ?? [],
      filings,
      findingIds: findings
        .filter((finding) => finding.treatment === "review_required" && finding.code !== "MISSING_ANNUAL_RETURNS"
          && finding.affectedFinancialYears.at(-1) === financialYear)
        .map((finding) => finding.id),
    };
  });
  const placed = new Set(chapters.flatMap((chapter) => [...chapter.events, ...chapter.filings]));
  return { years: chapters, unplaced: timeline.filter((event) => !placed.has(event)) };
}

function headline(row: FinancialYearRow | undefined, isFirst: boolean, findings: DataFinding[]): string {
  if (!row || row.status === "missing") return "No accounts for this year";
  if (row.status === "ambiguous") return "The accounts for this year do not agree";
  if (row.revenueInr === null) return "Revenue for this year cannot be read";
  const loss = row.profitInr !== null && row.profitInr < 0;
  if (isFirst) return loss ? "The first accounts show a loss" : "The first accounts";
  const growth = row.revenueGrowthPct.value;
  if (growth === null) return loss ? "Accounts are available again and show a loss" : "Accounts are available again";
  const unusual = findings.some((finding) =>
    finding.code === "UNUSUAL_REVENUE_MOVEMENT" && finding.affectedFinancialYears[1] === row.financialYear);
  if (unusual) return `Reported revenue ${growth < 0 ? "drops" : "jumps"} sharply`;
  const change = growth > 100
    ? "Revenue more than doubles"
    : growth === 0 ? "Revenue stays the same" : `Revenue ${growth < 0 ? "falls" : "grows"} ${roughPercent(Math.abs(growth))}`;
  return loss ? `${change} and the company makes a loss` : change;
}

function details(row: FinancialYearRow | undefined, before: FinancialYearRow | undefined): string[] {
  if (!row || row.status === "missing") return ["The supplied filings have no accounts for this year, so its revenue and profit are unknown."];
  if (row.revenueInr === null && row.profitInr === null) return [row.reason];
  const sentences: string[] = [];
  const growth = row.revenueGrowthPct.value;
  if (growth !== null && before && before.revenueInr !== null) {
    sentences.push(`Revenue ${changeInWords(growth)}, from ${formatMoney(before.revenueInr)}.`);
  } else if (before) {
    sentences.push(`There is no figure for ${displayYear(before.financialYear)} to compare it with.`);
  }
  if (row.marginPct.value !== null) sentences.push(perHundred(row.marginPct.value));
  return sentences;
}

const unitClue = (clue: UnitClue | undefined) =>
  clue ? [`The filing gives its amounts in ${unitWord(clue.filedUnit)}. In ${unitWord(clue.otherUnit)}, they would fit the years around them.`] : [];

const revision = (financialYear: string, findings: DataFinding[]) =>
  findings
    .filter((finding) => finding.code === "REVISED_ACCOUNT" && finding.affectedFinancialYears.includes(financialYear))
    .map((finding) => `The accounts were filed again as revised. These figures come from the revised filing, ${finding.affectedFilingIds[0]}.`);

/** The shareholder count for each year with a usable annual return, compared with the last year that had one. */
function shareholderNotes(years: string[], yearly: ReadonlyMap<string, TimelineEvent[]>, entries: ReadonlyMap<number, RegisterEntry>) {
  const notes = new Map<string, string>();
  let last: { year: string; count: number } | null = null;
  for (const year of years) {
    const returns = (yearly.get(year) ?? []).filter((event) => event.form === "Annual return" && event.status === "recorded");
    const raw = entries.get(returns[0]?.sourceIndex ?? -1)?.raw;
    const count = returns.length === 1 && isRecord(raw) ? raw.shareholders : null;
    if (typeof count !== "number") continue;
    const change = last && last.count !== count
      ? `, ${count > last.count ? "up" : "down"} from ${formatCount(last.count)} in ${displayYear(last.year)}` : "";
    notes.set(year, `The annual return lists ${formatCount(count)} ${count === 1 ? "shareholder" : "shareholders"}${change}.`);
    last = { year, count };
  }
  return notes;
}
