import type { MoneyUnit } from "../utils/currency";

export type IssueCode = "DATE_UNPARSEABLE" | "UNIT_UNKNOWN" | "FILING_INCOMPLETE" | "FORM_UNKNOWN";

export type ValidationIssue = { code: IssueCode; field: string; message: string };

export type AccountFigures = {
  unitRaw: unknown;
  unit: MoneyUnit | null;
  revenueRaw: unknown;
  profitRaw: unknown;
  revenueInr: number | null;
  profitInr: number | null;
  isRevised: boolean;
};

export type NormalizedFiling = {
  /** Position in the source file. Unique even when filing IDs repeat. */
  sourceIndex: number;
  id: string | null;
  /** Filing ID for display, or the record's position when it has no ID. */
  ref: string;
  form: string;
  /** The source record, untouched. */
  raw: unknown;
  filedRaw: unknown;
  filedDate: string | null;
  financialYear: string | null;
  parseStatus: "valid" | "partial" | "invalid";
  issues: ValidationIssue[];
  /** Present on Accounts filings only. */
  account: AccountFigures | null;
};

export type AnalyticalStatus =
  | "used"
  | "duplicate"
  | "superseded"
  | "conflict"
  | "ambiguous"
  | "not_usable"
  | "recorded";

export type RegisterEntry = NormalizedFiling & {
  status: AnalyticalStatus;
  statusReason: string;
  duplicateOf: number | null;
  findingIds: string[];
};

export type YearStatus = "reported" | "missing" | "ambiguous" | "incomplete";

export type YearResolution = {
  financialYear: string;
  selected: NormalizedFiling | null;
  superseded: NormalizedFiling[];
  /** Every distinct Accounts filing for the year. */
  candidates: NormalizedFiling[];
  status: Exclude<YearStatus, "missing">;
  reason: string;
};

/** A derived percentage, or the reason there isn't one. */
export type DerivedMetric =
  | { value: number; unavailableReason: null }
  | { value: null; unavailableReason: string };

export type FinancialYearRow = {
  financialYear: string;
  status: YearStatus;
  revenueInr: number | null;
  profitInr: number | null;
  marginPct: DerivedMetric;
  revenueGrowthPct: DerivedMetric;
  selectedFilingId: string | null;
  otherFilingIds: string[];
  reason: string;
};

export type FindingCode =
  | IssueCode
  | "MIXED_UNITS"
  | "MIXED_DATE_STYLES"
  | "DUPLICATE_FILING"
  | "POSSIBLE_DUPLICATE"
  | "FILING_ID_CONFLICT"
  | "REVISED_ACCOUNT"
  | "AMBIGUOUS_ACCOUNTS"
  | "MISSING_FINANCIAL_YEAR"
  | "MISSING_ANNUAL_RETURNS"
  | "UNUSUAL_REVENUE_MOVEMENT"
  | "LOAN_EVENT_CHRONOLOGY";

export type Evidence = { label: string; value: string; filingId: string; sourceIndex: number };

export type DataFinding = {
  id: string;
  code: FindingCode;
  severity: "info" | "warning" | "critical";
  title: string;
  /** What was found. */
  explanation: string;
  whyItMatters: string;
  /** The test that produced this finding, in plain words. */
  rule: string;
  /** What this page did about it. */
  handling: string;
  /** What the data cannot settle. */
  uncertainty: string;
  affectedFilingIds: string[];
  affectedFinancialYears: string[];
  evidence: Evidence[];
  recommendedReview: string;
  treatment: "informational" | "excluded_duplicate" | "superseded" | "review_required";
};

export type TimelineEvent = {
  sourceIndex: number;
  filingId: string;
  form: string;
  /** The date the document was filed, which may differ from when the event happened. */
  filedDate: string | null;
  title: string;
  description: string;
  status: AnalyticalStatus;
  findingIds: string[];
};

/** One part of the summary, with the filings that support it. */
export type StoryBeat = { title: string; text: string; filingIds: string[] };

export type Overview = {
  headline: string;
  /** What to check before relying on the latest figures. */
  caution: { text: string; findingId: string } | null;
  beats: StoryBeat[];
  revenueInsight: string;
  profitInsight: string;
};

export type YearChapter = {
  financialYear: string;
  status: YearStatus;
  headline: string;
  details: string[];
  revenueInr: number | null;
  profitInr: number | null;
  /** Events whose filing date falls in this April-to-March year. */
  events: TimelineEvent[];
  /** Accounts and annual returns that report on this year, whenever they were filed. */
  filings: TimelineEvent[];
  /** Findings to review that concern this year. */
  findingIds: string[];
};

export type KeyMetric = {
  key: "revenue" | "profit" | "margin";
  label: string;
  value: number | null;
  unit: "inr" | "percent";
  financialYear: string | null;
  /** The financial year just before, whose value may be missing. */
  previous: { financialYear: string; value: number | null } | null;
  filingIds: string[];
  unavailableReason: string | null;
};

export type CompanyViewModel = {
  company: string;
  sourceNote: string | null;
  overview: Overview;
  years: YearChapter[];
  /** Filings with no readable date or year, so they belong to no chapter. */
  unplaced: TimelineEvent[];
  metrics: KeyMetric[];
  financials: FinancialYearRow[];
  timeline: { dated: TimelineEvent[]; undated: TimelineEvent[] };
  findings: DataFinding[];
  register: RegisterEntry[];
  summary: {
    rawFilingCount: number;
    distinctFilingCount: number;
    reportedYearCount: number;
    totalYearCount: number;
    reviewRequiredCount: number;
    recordsWithIssues: number;
  };
};
