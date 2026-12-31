import { isRecord } from "../data/normalizeFiling";
import { formatMoney } from "../utils/currency";
import { displayYear, formatDate } from "../utils/dates";
import type { UnitClue } from "./findUnitClues";
import { changeInWords, list, profitOrLoss, unitWord } from "./plainLanguage";
import type { DataFinding, FinancialYearRow, Overview, RegisterEntry, StoryBeat } from "./types";

type ReportedRow = FinancialYearRow & { revenueInr: number; profitInr: number; selectedFilingId: string };

const isReported = (row: FinancialYearRow): row is ReportedRow =>
  row.revenueInr !== null && row.profitInr !== null && row.selectedFilingId !== null;

/** Collects sentences together with the filings behind them. */
function beat(title: string) {
  const sentences: string[] = [];
  const filingIds = new Set<string>();
  return {
    add(sentence: string, ids: string[]) {
      sentences.push(sentence);
      for (const id of ids) filingIds.add(id);
    },
    done: (): StoryBeat[] => (sentences.length ? [{ title, text: sentences.join(" "), filingIds: [...filingIds] }] : []),
  };
}

/** The one-minute version: how it started, what changed and where it stands. Facts only, with no reasons given. */
export function buildOverview(
  company: string,
  register: RegisterEntry[],
  series: FinancialYearRow[],
  findings: DataFinding[],
  unitClues: ReadonlyMap<string, UnitClue>,
): Overview {
  const events = register.filter((entry) => entry.status === "recorded" && entry.parseStatus === "valid");
  const ofForm = (form: string) => events.filter((entry) => entry.form === form);
  const reported = series.filter(isReported);
  const first = reported[0];
  const latest = reported.at(-1);

  return {
    headline: headline(company, first, latest),
    caution: caution(latest, series, findings, unitClues),
    beats: [
      ...start(ofForm("Incorporation"), first),
      ...changes(ofForm, reported, findings, unitClues),
      ...(latest && latest !== first ? now(latest, series, findings, unitClues) : []),
    ],
    revenueInsight: revenueInsight(series),
    profitInsight: profitInsight(reported),
  };
}

function headline(company: string, first?: ReportedRow, latest?: ReportedRow): string {
  if (!first || !latest) return `${company} has no usable accounts in the supplied filings.`;
  if (first === latest) return `Revenue of ${formatMoney(first.revenueInr)} was reported for ${displayYear(first.financialYear)}.`;
  return `Reported revenue went from ${formatMoney(first.revenueInr)} in ${displayYear(first.financialYear)} to ${formatMoney(latest.revenueInr)} in ${displayYear(latest.financialYear)}.`;
}

function start(incorporations: RegisterEntry[], first?: ReportedRow): StoryBeat[] {
  const { add, done } = beat("How it started");
  const [incorporation] = incorporations;
  if (incorporation?.filedDate && incorporations.length === 1 && isRecord(incorporation.raw)) {
    const { directors, capital_inr: capital } = incorporation.raw;
    const who = Array.isArray(directors) && directors.length
      ? ` Its first ${directors.length === 1 ? "director was" : "directors were"} ${list(directors.map(String))}.` : "";
    const money = typeof capital === "number" ? ` with ${formatMoney(capital)} of capital` : "";
    add(`The company was set up${money}, in papers filed on ${formatDate(incorporation.filedDate)}.${who}`, [incorporation.ref]);
  }
  if (first) {
    add(`Its first accounts, for ${displayYear(first.financialYear)}, show revenue of ${formatMoney(first.revenueInr)} and ${profitOrLoss(first.profitInr)}.`,
      [first.selectedFilingId]);
  }
  return done();
}

function changes(
  ofForm: (form: string) => RegisterEntry[], reported: ReportedRow[], findings: DataFinding[],
  unitClues: ReadonlyMap<string, UnitClue>,
): StoryBeat[] {
  const { add, done } = beat("What changed");
  // The latest year is covered under "Where it stands".
  for (const row of reported.slice(0, -1)) {
    const unusual = unusualMovement(row.financialYear, findings);
    if (unusual && row.revenueGrowthPct.value !== null) {
      add(`Reported revenue ${changeInWords(row.revenueGrowthPct.value)} in ${displayYear(row.financialYear)}, to ${formatMoney(row.revenueInr)}.`,
        unusual.affectedFilingIds);
      const clue = unitClues.get(row.financialYear);
      if (clue) add(`That figure may be in the wrong unit: ${formatMoney(clue.revenueInr)} would fit the years around it.`, []);
    }
  }
  const shares = ofForm("Share allotment");
  if (shares.length) {
    const raised = shares.reduce((sum, entry) => sum + (isRecord(entry.raw) ? Number(entry.raw.raised_inr) : 0), 0);
    add(`The company raised ${formatMoney(raised)} by issuing shares.`, shares.map((entry) => entry.ref));
  }

  const worst = reported.filter((row) => row.profitInr < 0).sort((a, b) => a.profitInr - b.profitInr)[0];
  if (worst) {
    add(`Its largest reported loss was ${formatMoney(-worst.profitInr)}, in ${displayYear(worst.financialYear)}.`, [worst.selectedFilingId]);
  }

  const left = ofForm("Director left");
  const joined = ofForm("Director joined");
  const names = (entries: RegisterEntry[]) => list(entries.map((entry) => (isRecord(entry.raw) ? String(entry.raw.name) : entry.ref)));
  const moves = [
    ...(left.length ? [`${names(left)} left the board`] : []),
    ...(joined.length ? [`${names(joined)} joined ${left.length ? "it" : "the board"}`] : []),
  ];
  if (moves.length) add(`${list(moves)}.`, [...left, ...joined].map((entry) => entry.ref));
  return done();
}

const unusualMovement = (financialYear: string, findings: DataFinding[]) => findings.find((finding) =>
  finding.code === "UNUSUAL_REVENUE_MOVEMENT" && finding.affectedFinancialYears[1] === financialYear);

/** The year just before, when its own figure is the likelier reason for an unusual change. */
const doubtfulYearBefore = (row: ReportedRow, series: FinancialYearRow[], unitClues: ReadonlyMap<string, UnitClue>) =>
  unitClues.get(series[series.findIndex((item) => item.financialYear === row.financialYear) - 1]?.financialYear ?? "");

function caution(
  latest: ReportedRow | undefined, series: FinancialYearRow[], findings: DataFinding[], unitClues: ReadonlyMap<string, UnitClue>,
): Overview["caution"] {
  const finding = latest && unusualMovement(latest.financialYear, findings);
  if (!finding) return null;
  const clue = doubtfulYearBefore(latest, series, unitClues);
  const earlier = clue && unusualMovement(clue.financialYear, findings);
  if (!clue || !earlier) return { text: "Check the latest figures before relying on them", findingId: finding.id };
  return {
    text: `Check ${displayYear(clue.financialYear)} first: its figures may be in ${unitWord(clue.otherUnit)}, not ${unitWord(clue.filedUnit)}`,
    findingId: earlier.id,
  };
}

function now(
  latest: ReportedRow, series: FinancialYearRow[], findings: DataFinding[], unitClues: ReadonlyMap<string, UnitClue>,
): StoryBeat[] {
  const { add, done } = beat("Where it stands");
  add(`The latest accounts, for ${displayYear(latest.financialYear)}, show ${profitOrLoss(latest.profitInr)}.`, [latest.selectedFilingId]);
  const growth = latest.revenueGrowthPct.value;
  if (growth !== null) add(`Revenue ${changeInWords(growth)}.`, []);
  const clue = doubtfulYearBefore(latest, series, unitClues);
  if (clue) add(`That jump is measured from the very low ${displayYear(clue.financialYear)} figure, so check that year first.`, []);
  else if (unusualMovement(latest.financialYear, findings)) add("That is an unusually large change, so check it before relying on it.", []);
  return done();
}

function revenueInsight(series: FinancialYearRow[]): string {
  const changes = series.flatMap((row) => (row.revenueGrowthPct.value === null ? [] : [row.revenueGrowthPct.value]));
  if (!changes.length) return "There are no two years in a row to compare.";
  return `Revenue grew in ${changes.filter((change) => change > 0).length} of the ${changes.length} years that can be compared.`;
}

function profitInsight(reported: ReportedRow[]): string {
  const losses = reported.filter((row) => row.profitInr < 0).map((row) => displayYear(row.financialYear));
  if (!reported.length) return "No usable profit figures were reported.";
  if (!losses.length) return "No year with accounts shows a loss.";
  return `${losses.length} of ${reported.length} years with accounts show a loss: ${list(losses)}.`;
}
