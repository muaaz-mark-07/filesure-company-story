import { isRecord } from "../data/normalizeFiling";
import { formatCount, formatMoney } from "../utils/currency";
import { displayYear } from "../utils/dates";
import type { RegisterEntry, TimelineEvent } from "./types";

/** One event per distinct filing. Filings without a readable date are listed separately. */
export function buildTimeline(register: RegisterEntry[]): { dated: TimelineEvent[]; undated: TimelineEvent[] } {
  const events = register
    .filter((entry) => entry.status !== "duplicate")
    .map((entry): TimelineEvent => ({
      sourceIndex: entry.sourceIndex,
      filingId: entry.ref,
      form: entry.form,
      filedDate: entry.filedDate,
      ...describe(entry),
      status: entry.status,
      findingIds: entry.findingIds,
    }));
  const dated = events
    .filter((event) => event.filedDate !== null)
    .sort((a, b) =>
      a.filedDate === b.filedDate ? a.sourceIndex - b.sourceIndex : (a.filedDate ?? "") < (b.filedDate ?? "") ? -1 : 1);
  return { dated, undated: events.filter((event) => event.filedDate === null) };
}

function describe(entry: RegisterEntry): { title: string; description: string } {
  const raw = isRecord(entry.raw) ? entry.raw : {};
  const text = (field: string) => (typeof raw[field] === "string" ? raw[field] : "Not stated");
  const count = (field: string) => (typeof raw[field] === "number" ? formatCount(raw[field]) : "Not stated");
  const money = (field: string) => (typeof raw[field] === "number" ? formatMoney(raw[field]) : "Not stated");
  const year = entry.financialYear ? displayYear(entry.financialYear) : "an unknown year";

  switch (entry.form) {
    case "Accounts": {
      const figure = (inr: number | null | undefined) => (inr == null ? "not available" : formatMoney(inr));
      return {
        title: `${entry.account?.isRevised ? "Revised accounts" : "Accounts"} filed for ${year}`,
        description: `Revenue: ${figure(entry.account?.revenueInr)}. Profit or loss: ${figure(entry.account?.profitInr)}.`,
      };
    }
    case "Annual return":
      return { title: `Annual return filed for ${year}`, description: `Shareholders reported: ${count("shareholders")}.` };
    case "Incorporation": {
      const directors = Array.isArray(raw.directors) && raw.directors.length ? raw.directors.join(", ") : "Not stated";
      return { title: "Company set up", description: `Directors: ${directors}. Capital: ${money("capital_inr")}.` };
    }
    case "Share allotment":
      return { title: "New shares issued", description: `Shares: ${count("shares")}. Amount raised: ${money("raised_inr")}.` };
    case "Loan registered":
    case "Loan repaid":
      return {
        title: entry.form === "Loan repaid" ? "Loan repayment filed" : "Loan registration filed",
        description: `Lender: ${text("lender")}. Amount: ${money("amount_inr")}.`,
      };
    case "Director joined":
    case "Director left":
      return { title: `${text("name")} ${entry.form === "Director left" ? "left" : "joined"} as a director`, description: "" };
    default:
      return { title: `Unrecognised filing: ${entry.form}`, description: "This filing type is not interpreted." };
  }
}
