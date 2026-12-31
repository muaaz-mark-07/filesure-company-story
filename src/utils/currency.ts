export const UNIT_TO_INR = { rupees: 1, lakhs: 100_000, crores: 10_000_000 } as const;

export type MoneyUnit = keyof typeof UNIT_TO_INR;

export function parseUnit(raw: unknown): MoneyUnit | null {
  if (typeof raw !== "string") return null;
  const unit = raw.trim().toLowerCase();
  return Object.hasOwn(UNIT_TO_INR, unit) ? (unit as MoneyUnit) : null;
}

/** Converts to INR, rounded to the paisa so binary floating-point noise is not carried forward. */
export function toInr(value: number, unit: MoneyUnit): number {
  const paise = Math.round(value * UNIT_TO_INR[unit] * 100);
  if (!Number.isSafeInteger(paise)) throw new RangeError("Amount is outside the supported range");
  return paise / 100;
}

// Building a formatter costs far more than using one, so each is kept.
const formatters = new Map<string, Intl.NumberFormat>();

function number(value: number, minimum: number, maximum = 2): string {
  const key = `${minimum}-${maximum}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-IN", { minimumFractionDigits: minimum, maximumFractionDigits: maximum });
    formatters.set(key, formatter);
  }
  return formatter.format(value);
}

/** A whole number with Indian digit grouping. */
export const formatCount = (value: number) => number(value, 0, 0);

function money(inr: number, decimals: number): string {
  const size = Math.abs(inr);
  const sign = inr < 0 ? "-" : "";
  if (size >= UNIT_TO_INR.crores) return `${sign}₹${number(size / UNIT_TO_INR.crores, 0, decimals)} crore`;
  if (size >= UNIT_TO_INR.lakhs) return `${sign}₹${number(size / UNIT_TO_INR.lakhs, 0, decimals)} lakh`;
  return `${sign}₹${number(size, 0)}`;
}

/** The amount the way people say it, in crore, lakh or rupees. Rounded to two decimals. */
export const formatMoney = (inr: number) => money(inr, 2);

/** The same style without rounding, down to the paisa, for tables and evidence. */
export const formatExactMoney = (inr: number) => money(inr, 9);

/** A margin's size as rupees out of every ₹100 of revenue, without saying whether it was kept or lost. */
export const perHundredAmount = (marginPct: number) => `₹${number(Math.abs(marginPct), 2)}`;

/** "₹8.46 kept" or "₹16.85 lost", so a loss never reads as a negative amount kept. */
export const formatPerHundred = (marginPct: number) => `${perHundredAmount(marginPct)} ${marginPct < 0 ? "lost" : "kept"}`;

export function formatPercent(value: number): string {
  return `${number(value, 2)}%`;
}

/** A shorter percentage for sentences. */
export function roughPercent(value: number): string {
  return `${number(value, 0, 1)}%`;
}
