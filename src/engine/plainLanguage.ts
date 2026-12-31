import { type MoneyUnit, formatCount, formatMoney, perHundredAmount, roughPercent } from "../utils/currency";

export const list = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

export const profitOrLoss = (inr: number) =>
  inr < 0 ? `a loss of ${formatMoney(-inr)}` : inr === 0 ? "neither a profit nor a loss" : `a profit of ${formatMoney(inr)}`;

/** A profit margin as money: what was left, or lost, for every ₹100 earned. */
export const perHundred = (marginPct: number) => {
  const amount = perHundredAmount(marginPct);
  return marginPct < 0 ? `It lost ${amount} for every ₹100 of revenue.` : `It kept ${amount} of every ₹100 of revenue as profit.`;
};

/** "lakh" and "crore" the way they are said, for the unit words used in filings. */
export const unitWord = (unit: MoneyUnit) => ({ rupees: "rupees", lakhs: "lakh", crores: "crore" })[unit];

/** A change in words. Beyond tripling, a multiple is easier to picture than a percentage. */
export function changeInWords(growthPct: number): string {
  if (growthPct >= 200) return `rose to about ${formatCount(Math.round(growthPct / 100 + 1))} times the year before`;
  if (growthPct === 0) return "stayed the same";
  return `${growthPct < 0 ? "fell" : "grew"} ${roughPercent(Math.abs(growthPct))}`;
}
