import type { AccountFigures, NormalizedFiling, ValidationIssue } from "../engine/types";
import { parseUnit, toInr, type MoneyUnit } from "../utils/currency";
import { isAmbiguousDate, parseFilingDate, parseFinancialYear } from "../utils/dates";
import { formSchemas, isKnownForm } from "./schemas";

const FORMS_WITH_FINANCIAL_YEAR = new Set(["Accounts", "Annual return"]);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Turns one source record into a normalized filing. Never throws and never drops a record. */
export function normalizeFiling(raw: unknown, sourceIndex: number): NormalizedFiling {
  const position = `Record ${sourceIndex + 1}`;
  if (!isRecord(raw)) {
    return {
      sourceIndex, id: null, ref: position, form: "Unknown", raw,
      filedRaw: null, filedDate: null, financialYear: null, parseStatus: "invalid", account: null,
      issues: [{ code: "FILING_INCOMPLETE", field: "record", message: "The record is not an object." }],
    };
  }

  const issues: ValidationIssue[] = [];
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : null;
  if (!id) issues.push({ code: "FILING_INCOMPLETE", field: "id", message: "The filing ID is missing or invalid." });

  const form = typeof raw.form === "string" && raw.form.trim() ? raw.form.trim() : "Unknown";
  if (isKnownForm(form)) {
    const result = formSchemas[form].safeParse(raw);
    for (const issue of result.error?.issues ?? []) {
      const field = issue.path.join(".") || "record";
      issues.push({ code: "FILING_INCOMPLETE", field, message: `"${field}" is missing or invalid.` });
    }
  } else {
    issues.push({ code: "FORM_UNKNOWN", field: "form", message: `"${form}" is not a supported filing type.` });
  }

  const filedDate = parseFilingDate(raw.filed);
  if (!filedDate) {
    issues.push({ code: "DATE_UNPARSEABLE", field: "filed", message: isAmbiguousDate(raw.filed)
      ? "The filing date could mean two different days, so it is not used."
      : "The filing date is missing or not a supported date." });
  }

  const financialYear = parseFinancialYear(raw.financial_year);
  const yearExpected = FORMS_WITH_FINANCIAL_YEAR.has(form) || (raw.financial_year ?? null) !== null;
  if (!financialYear && yearExpected) {
    issues.push({ code: "FILING_INCOMPLETE", field: "financial_year", message: "The financial year is missing or invalid." });
  }

  return {
    sourceIndex, id, ref: id ?? position, form, raw,
    filedRaw: raw.filed ?? null, filedDate, financialYear,
    account: form === "Accounts" ? normalizeAccount(raw, issues) : null,
    parseStatus: issues.length === 0 ? "valid" : "partial",
    issues,
  };
}

function normalizeAccount(raw: Record<string, unknown>, issues: ValidationIssue[]): AccountFigures {
  const unit = parseUnit(raw.unit);
  if (!unit) {
    issues.push({ code: "UNIT_UNKNOWN", field: "unit", message: "The currency unit is missing or unsupported." });
  }
  return {
    unitRaw: raw.unit ?? null,
    unit,
    revenueRaw: raw.revenue ?? null,
    profitRaw: raw.profit ?? null,
    revenueInr: amount(raw.revenue, unit, "revenue", issues),
    profitInr: amount(raw.profit, unit, "profit", issues),
    // Only a note that starts with "Revised" counts, so "Not revised" does not.
    isRevised: typeof raw.note === "string" && /^\s*revised\b/i.test(raw.note),
  };
}

function amount(value: unknown, unit: MoneyUnit | null, field: string, issues: ValidationIssue[]): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || !unit) return null;
  try {
    return toInr(value, unit);
  } catch {
    issues.push({ code: "FILING_INCOMPLETE", field, message: `"${field}" is too large to use safely.` });
    return null;
  }
}
