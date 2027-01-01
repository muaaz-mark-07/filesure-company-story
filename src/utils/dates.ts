const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** True for a slash date such as 05/04/2020, which is a real day whether it is read day first or month first. */
export function isAmbiguousDate(raw: unknown): boolean {
  const match = typeof raw === "string" ? /^(\d{2})\/(\d{2})\/\d{4}$/.exec(raw.trim()) : null;
  if (!match) return false;
  const [first, second] = [Number(match[1]), Number(match[2])];
  return first !== second && first >= 1 && first <= 12 && second >= 1 && second <= 12;
}

/** Parses YYYY-MM-DD, or DD/MM/YYYY when it can only mean one day, into canonical YYYY-MM-DD. Anything else is null. */
export function parseFilingDate(raw: unknown): string | null {
  if (typeof raw !== "string" || isAmbiguousDate(raw)) return null;
  const text = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const dayFirst = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  const [year, month, day] = iso
    ? [iso[1], iso[2], iso[3]]
    : dayFirst
      ? [dayFirst[3], dayFirst[2], dayFirst[1]]
      : [];
  if (!year || !month || !day) return null;
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  if (daysInMonth === undefined || d < 1 || d > daysInMonth) return null;
  return `${year}-${month}-${day}`;
}

/** True for a date written like 29/10/2019, with the day first. */
export const isDayFirst = (raw: unknown) => typeof raw === "string" && raw.includes("/");

/** Accepts YYYY-YY where the suffix is the following year. */
export function parseFinancialYear(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const match = /^(\d{4})-(\d{2})$/.exec(raw.trim());
  if (!match) return null;
  const canonical = financialYearFromStart(Number(match[1]));
  return canonical === raw.trim() ? canonical : null;
}

export function financialYearStart(financialYear: string): number {
  return Number(financialYear.slice(0, 4));
}

export function financialYearFromStart(start: number): string {
  return `${String(start).padStart(4, "0")}-${String((start + 1) % 100).padStart(2, "0")}`;
}

/** "2019-10-29" becomes "29 Oct 2019". Expects a canonical date. */
export function formatDate(canonical: string): string {
  const [year, month, day] = canonical.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

/** "2019-20" becomes "2019–20" for display. */
export function displayYear(financialYear: string): string {
  return financialYear.replace("-", "–");
}

/** The April-to-March year that contains a canonical date. */
export function financialYearOfDate(canonical: string): string {
  const year = Number(canonical.slice(0, 4));
  return financialYearFromStart(Number(canonical.slice(5, 7)) >= 4 ? year : year - 1);
}
