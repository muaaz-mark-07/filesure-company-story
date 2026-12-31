import type { NormalizedFiling, YearResolution } from "./types";

const isUsable = (filing: NormalizedFiling) =>
  filing.account !== null && (filing.account.revenueInr !== null || filing.account.profitInr !== null);

/** Picks at most one Accounts filing per financial year, and only when the source makes the choice clear. */
export function resolveAccountRevisions(
  distinct: NormalizedFiling[],
  conflictIndexes: ReadonlySet<number>,
): Map<string, YearResolution> {
  const byYear = new Map<string, NormalizedFiling[]>();
  for (const filing of distinct) {
    if (!filing.account || !filing.financialYear) continue;
    const group = byYear.get(filing.financialYear);
    if (group) group.push(filing);
    else byYear.set(filing.financialYear, [filing]);
  }
  return new Map([...byYear].map(([year, candidates]) => [year, resolveYear(year, candidates, conflictIndexes)]));
}

function resolveYear(
  financialYear: string,
  candidates: NormalizedFiling[],
  conflictIndexes: ReadonlySet<number>,
): YearResolution {
  const unresolved = (status: "ambiguous" | "incomplete", reason: string): YearResolution => ({
    financialYear, candidates, selected: null, superseded: [], status, reason,
  });
  const select = (selected: NormalizedFiling, superseded: NormalizedFiling[], reason: string): YearResolution => ({
    financialYear, candidates, selected, superseded, reason,
    status: selected.account?.revenueInr === null || selected.account?.profitInr === null ? "incomplete" : "reported",
  });

  if (candidates.some((filing) => conflictIndexes.has(filing.sourceIndex))) {
    return unresolved("ambiguous", "A filing for this year shares its ID with a filing that has different content.");
  }

  const revised = candidates.filter((filing) => filing.account?.isRevised);
  const [revision] = revised;
  if (revised.length > 1) {
    return unresolved("ambiguous", "More than one filing for this year is marked as revised.");
  }
  if (revision) {
    if (!isUsable(revision)) {
      return unresolved("incomplete", "The revised filing for this year has no usable figures.");
    }
    const superseded = candidates.filter((filing) => filing !== revision);
    return select(revision, superseded, "This filing is explicitly marked as revised.");
  }

  const usable = candidates.filter(isUsable);
  const [only] = usable;
  if (usable.length > 1) {
    return unresolved("ambiguous", "Several filings report this year and none is marked as revised.");
  }
  if (!only) return unresolved("incomplete", "No filing for this year has usable figures.");
  return select(only, [], "This is the only usable accounts filing for the year.");
}
