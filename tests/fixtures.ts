import { readFileSync } from "node:fs";

export const sourceText = readFileSync("public/data/filings.json");
export const readSource = (): { company: string; filings: Record<string, unknown>[] } =>
  JSON.parse(sourceText.toString("utf8"));

export const dataset = (...filings: unknown[]) => ({ company: "Test Co", filings });

export const accounts = (id: string, financial_year: string, revenue: unknown, extra: Record<string, unknown> = {}) => ({
  id, form: "Accounts", filed: "2020-10-30", financial_year, unit: "lakhs", revenue, profit: 1, ...extra,
});
