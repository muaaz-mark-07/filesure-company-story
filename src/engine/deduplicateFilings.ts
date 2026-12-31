import { isRecord } from "../data/normalizeFiling";
import { stableStringify } from "../utils/stableStringify";
import type { NormalizedFiling } from "./types";

export type DeduplicationResult = {
  /** All filings except exact duplicates. Conflicting filings are included. */
  distinct: NormalizedFiling[];
  duplicateGroups: Array<{ canonical: NormalizedFiling; duplicates: NormalizedFiling[] }>;
  /** Filings that share an ID but not their content. */
  conflictGroups: NormalizedFiling[][];
  /** Filings with different IDs whose dated content is otherwise the same. They stay separate. */
  lookalikeGroups: NormalizedFiling[][];
};

/** The filing's meaning: dates, years and amounts in canonical form, other fields as filed. */
function semanticPayload(filing: NormalizedFiling, withId = true): string {
  if (!isRecord(filing.raw)) return stableStringify(filing.raw);
  const payload: Record<string, unknown> = { ...filing.raw, id: withId ? filing.id : null, form: filing.form };
  if (filing.filedDate) payload.filed = filing.filedDate;
  if (filing.financialYear) payload.financial_year = filing.financialYear;
  const account = filing.account;
  if (account && account.revenueInr !== null && account.profitInr !== null) {
    payload.unit = "inr";
    payload.revenue = account.revenueInr;
    payload.profit = account.profitInr;
  }
  return stableStringify(payload);
}

export function deduplicateFilings(filings: NormalizedFiling[]): DeduplicationResult {
  const byId = new Map<string, NormalizedFiling[]>();
  for (const filing of filings) {
    if (!filing.id) continue;
    const group = byId.get(filing.id);
    if (group) group.push(filing);
    else byId.set(filing.id, [filing]);
  }

  const duplicateIndexes = new Set<number>();
  const result: DeduplicationResult = { distinct: [], duplicateGroups: [], conflictGroups: [], lookalikeGroups: [] };
  for (const group of byId.values()) {
    const [canonical, ...rest] = group;
    if (!canonical || rest.length === 0) continue;
    if (new Set(group.map((filing) => semanticPayload(filing))).size > 1) {
      result.conflictGroups.push(group);
      continue;
    }
    result.duplicateGroups.push({ canonical, duplicates: rest });
    for (const duplicate of rest) duplicateIndexes.add(duplicate.sourceIndex);
  }
  result.distinct = filings.filter((filing) => !duplicateIndexes.has(filing.sourceIndex));

  const conflicting = new Set(result.conflictGroups.flat());
  const byContent = new Map<string, NormalizedFiling[]>();
  for (const filing of result.distinct) {
    if (!filing.filedDate || conflicting.has(filing)) continue;
    const content = semanticPayload(filing, false);
    const group = byContent.get(content);
    if (group) group.push(filing);
    else byContent.set(content, [filing]);
  }
  result.lookalikeGroups = [...byContent.values()].filter((group) => group.length > 1);
  return result;
}
