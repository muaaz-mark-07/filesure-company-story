import type { AnalyticalStatus, DataFinding } from "../engine/types";

export const STATUS_LABELS: Record<AnalyticalStatus, string> = {
  used: "Used in figures",
  duplicate: "Duplicate",
  superseded: "Replaced",
  conflict: "Records disagree",
  ambiguous: "Unresolved",
  not_usable: "Not usable",
  recorded: "Listed",
};

export const findingAnchor = (id: string) => `finding-${id.replace(/[^\w-]/g, "-")}`;
export const needsReview = (finding: DataFinding) => finding.treatment === "review_required";
