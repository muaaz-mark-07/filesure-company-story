import { toInr, UNIT_TO_INR, type MoneyUnit } from "../utils/currency";
import { revenueGrowth } from "./buildFinancialSeries";
import { REVENUE_REVIEW_THRESHOLDS } from "./config";
import type { FinancialYearRow, YearResolution } from "./types";

/** A year whose revenue would fit its neighbours if the filed number were in another unit. Never applied to the figures. */
export type UnitClue = { financialYear: string; filedUnit: MoneyUnit; otherUnit: MoneyUnit; revenueInr: number };

export const isUnusual = (growthPct: number) =>
  growthPct <= -REVENUE_REVIEW_THRESHOLDS.decreasePct || growthPct >= REVENUE_REVIEW_THRESHOLDS.increasePct;

/**
 * Looks for a year with an unusual change on both sides, where exactly one other unit would make both changes ordinary.
 * This only suggests what to check: the filed unit is always the one used.
 */
export function findUnitClues(series: FinancialYearRow[], resolutions: ReadonlyMap<string, YearResolution>): Map<string, UnitClue> {
  const clues = new Map<string, UnitClue>();
  series.forEach((row, index) => {
    const before = series[index - 1]?.revenueInr ?? null;
    const after = series[index + 1];
    const account = resolutions.get(row.financialYear)?.selected?.account;
    const [into, outOf] = [row.revenueGrowthPct.value, after?.revenueGrowthPct.value ?? null];
    if (!account?.unit || typeof account.revenueRaw !== "number" || into === null || outOf === null || !after) return;
    if (!isUnusual(into) || !isUnusual(outOf)) return;

    const { unit: filedUnit, revenueRaw } = account;
    const fits = (Object.keys(UNIT_TO_INR) as MoneyUnit[]).flatMap((otherUnit) => {
      const inr = revenueRaw * UNIT_TO_INR[otherUnit];
      const changes = [revenueGrowth(inr, before).value, revenueGrowth(after.revenueInr, inr).value];
      return otherUnit !== filedUnit && changes.every((change) => change !== null && !isUnusual(change))
        ? [{ financialYear: row.financialYear, filedUnit, otherUnit, revenueInr: toInr(revenueRaw, otherUnit) }]
        : [];
    });
    const [only] = fits;
    if (only && fits.length === 1) clues.set(row.financialYear, only);
  });
  return clues;
}
