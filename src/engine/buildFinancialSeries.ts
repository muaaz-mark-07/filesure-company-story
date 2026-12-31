import { financialYearFromStart, financialYearStart } from "../utils/dates";
import type { DerivedMetric, FinancialYearRow, YearResolution } from "./types";

const available = (value: number): DerivedMetric => ({ value, unavailableReason: null });
const unavailable = (reason: string): DerivedMetric => ({ value: null, unavailableReason: reason });

export function profitMargin(revenueInr: number | null, profitInr: number | null): DerivedMetric {
  if (revenueInr === null || profitInr === null) return unavailable("Revenue or profit is not available.");
  if (revenueInr <= 0) return unavailable("Revenue is not above zero.");
  return available((profitInr / revenueInr) * 100);
}

/** `previous` must be the immediately preceding financial year; undefined means there is none. */
export function revenueGrowth(current: number | null, previous: number | null | undefined): DerivedMetric {
  if (previous === undefined) return unavailable("This is the first year in the series.");
  if (current === null) return unavailable("Revenue is not available for this year.");
  if (previous === null) return unavailable("Revenue is not available for the previous year.");
  if (previous <= 0) return unavailable("Previous-year revenue is not above zero.");
  return available(((current - previous) / previous) * 100);
}

/** One row for every year from the first to the last accounts year, including years with no filing. */
export function buildFinancialSeries(resolutions: ReadonlyMap<string, YearResolution>): FinancialYearRow[] {
  const starts = [...resolutions.keys()].map(financialYearStart).sort((a, b) => a - b);
  const first = starts[0];
  const last = starts.at(-1);
  if (first === undefined || last === undefined) return [];

  const rows: FinancialYearRow[] = [];
  for (let start = first; start <= last; start += 1) {
    const financialYear = financialYearFromStart(start);
    const resolution = resolutions.get(financialYear);
    const selected = resolution?.selected ?? null;
    const revenueInr = selected?.account?.revenueInr ?? null;
    const profitInr = selected?.account?.profitInr ?? null;
    rows.push({
      financialYear,
      status: resolution?.status ?? "missing",
      revenueInr,
      profitInr,
      marginPct: profitMargin(revenueInr, profitInr),
      revenueGrowthPct: revenueGrowth(revenueInr, rows.at(-1)?.revenueInr),
      selectedFilingId: selected?.ref ?? null,
      otherFilingIds: (resolution?.candidates ?? []).filter((filing) => filing !== selected).map((filing) => filing.ref),
      reason: resolution?.reason ?? "No accounts filing for this year is present in the supplied data.",
    });
  }
  return rows;
}
