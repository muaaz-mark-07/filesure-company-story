/**
 * Review thresholds for year-over-year revenue. These are alert heuristics:
 * crossing one asks for a human look and does not mean a filing is wrong.
 * The increase threshold is high because young companies often multiply small revenues.
 */
export const REVENUE_REVIEW_THRESHOLDS = {
  decreasePct: 50,
  increasePct: 500,
} as const;
