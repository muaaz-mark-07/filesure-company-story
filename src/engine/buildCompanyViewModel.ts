import { DatasetError } from "../data/datasetError";
import { normalizeFiling } from "../data/normalizeFiling";
import { envelopeSchema } from "../data/schemas";
import { buildFinancialSeries } from "./buildFinancialSeries";
import { buildOverview } from "./buildOverview";
import { buildTimeline } from "./buildTimeline";
import { buildYearStory } from "./buildYearStory";
import { deduplicateFilings, type DeduplicationResult } from "./deduplicateFilings";
import { detectFindings } from "./detectFindings";
import { findUnitClues } from "./findUnitClues";
import { resolveAccountRevisions } from "./resolveAccountRevisions";
import type {
  AnalyticalStatus, CompanyViewModel, DataFinding, FinancialYearRow, KeyMetric, NormalizedFiling, RegisterEntry, YearResolution,
} from "./types";

/** Runs the whole pipeline. Pure: the same input always gives the same result, and the input is not changed. */
export function buildCompanyViewModel(input: unknown): CompanyViewModel {
  const envelope = envelopeSchema.safeParse(input);
  if (!envelope.success) {
    throw new DatasetError("format", "The filings file does not have the expected structure.", { cause: envelope.error });
  }
  const { company, note, filings: source } = envelope.data;

  const filings = source.map(normalizeFiling);
  const dedup = deduplicateFilings(filings);
  const conflictIndexes = new Set(dedup.conflictGroups.flat().map((filing) => filing.sourceIndex));
  const resolutions = resolveAccountRevisions(dedup.distinct, conflictIndexes);
  const financials = buildFinancialSeries(resolutions);
  const unitClues = findUnitClues(financials, resolutions);
  const findings = detectFindings({ dedup, resolutions, series: financials, unitClues });
  const register = buildRegister(filings, dedup, conflictIndexes, resolutions, findings);
  const timeline = buildTimeline(register);

  return {
    company,
    sourceNote: note ?? null,
    overview: buildOverview(company, register, financials, findings, unitClues),
    ...buildYearStory(financials, register, timeline.dated.concat(timeline.undated), findings, unitClues),
    metrics: buildMetrics(financials),
    financials,
    timeline,
    findings,
    register,
    summary: {
      rawFilingCount: filings.length,
      distinctFilingCount: dedup.distinct.length,
      reportedYearCount: financials.filter((row) => row.status === "reported").length,
      totalYearCount: financials.length,
      reviewRequiredCount: findings.filter((finding) => finding.treatment === "review_required").length,
      recordsWithIssues: filings.filter((filing) => filing.issues.length > 0).length,
    },
  };
}

function buildRegister(
  filings: NormalizedFiling[],
  dedup: DeduplicationResult,
  conflictIndexes: ReadonlySet<number>,
  resolutions: ReadonlyMap<string, YearResolution>,
  findings: DataFinding[],
): RegisterEntry[] {
  const duplicateOf = new Map<number, NormalizedFiling>();
  for (const { canonical, duplicates } of dedup.duplicateGroups) {
    for (const duplicate of duplicates) duplicateOf.set(duplicate.sourceIndex, canonical);
  }
  const findingIds = new Map<number, string[]>();
  for (const finding of findings) {
    // Evidence can also cite neighbouring filings that the finding is not about.
    const affected = finding.evidence.filter((item) => finding.affectedFilingIds.includes(item.filingId));
    for (const index of new Set(affected.map((item) => item.sourceIndex))) {
      const ids = findingIds.get(index);
      if (ids) ids.push(finding.id);
      else findingIds.set(index, [finding.id]);
    }
  }

  const classify = (filing: NormalizedFiling): [AnalyticalStatus, string] => {
    const canonical = duplicateOf.get(filing.sourceIndex);
    if (canonical) return ["duplicate", `Same content as record ${canonical.sourceIndex + 1}, so it is not counted again.`];
    if (conflictIndexes.has(filing.sourceIndex)) return ["conflict", "Another record has the same ID but different content."];
    if (!filing.account) return ["recorded", "This record does not feed the financial figures."];
    const resolution = filing.financialYear ? resolutions.get(filing.financialYear) : undefined;
    if (!resolution) return ["not_usable", "The financial year cannot be read."];
    if (resolution.selected === filing) return ["used", resolution.reason];
    if (resolution.selected && resolution.superseded.includes(filing)) {
      return ["superseded", `Replaced by the revised filing ${resolution.selected.ref}.`];
    }
    if (resolution.status === "ambiguous") return ["ambiguous", resolution.reason];
    return ["not_usable", resolution.selected ? "This filing has no usable figures." : resolution.reason];
  };

  return filings.map((filing) => {
    const [status, statusReason] = classify(filing);
    return {
      ...filing,
      status,
      statusReason,
      duplicateOf: duplicateOf.get(filing.sourceIndex)?.sourceIndex ?? null,
      findingIds: findingIds.get(filing.sourceIndex) ?? [],
    };
  });
}

function buildMetrics(series: FinancialYearRow[]): KeyMetric[] {
  const latest = (
    key: KeyMetric["key"], label: string, unit: KeyMetric["unit"], read: (row: FinancialYearRow) => number | null,
  ): KeyMetric => {
    const index = series.findLastIndex((candidate) => read(candidate) !== null);
    const row = series[index];
    const before = series[index - 1];
    return {
      key, label, unit,
      value: row ? read(row) : null,
      financialYear: row?.financialYear ?? null,
      previous: before ? { financialYear: before.financialYear, value: read(before) } : null,
      filingIds: row?.selectedFilingId ? [row.selectedFilingId] : [],
      unavailableReason: row ? null : "No usable figure is present in the supplied filings.",
    };
  };
  return [
    latest("revenue", "Revenue", "inr", (row) => row.revenueInr),
    latest("profit", "Profit or loss", "inr", (row) => row.profitInr),
    latest("margin", "From every ₹100 of revenue", "percent", (row) => row.marginPct.value),
  ];
}
