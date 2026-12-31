import type { DataFinding, RegisterEntry } from "../engine/types";
import { formatExactMoney } from "../utils/currency";
import { formatDate } from "../utils/dates";
import { findingAnchor, STATUS_LABELS } from "./labels";

type Props = { entry: RegisterEntry; findings: DataFinding[]; onNavigate?: () => void };

const FIELD_NAMES: Record<string, string> = {
  id: "Filing ID", form: "Type", filed: "Filing date", capital_inr: "Capital in rupees", raised_inr: "Raised in rupees", amount_inr: "Amount in rupees",
};
const fieldName = (key: string) => FIELD_NAMES[key] ?? (key.charAt(0).toUpperCase() + key.slice(1)).replaceAll("_", " ");

function asSupplied(value: unknown): string {
  if (value === null || value === undefined) return "Not given";
  if (Array.isArray(value)) return value.map(asSupplied).join(", ");
  return typeof value === "string" ? value : JSON.stringify(value);
}

/** What the page made of a supplied field, for the fields it converts. */
function readAs(entry: RegisterEntry, key: string): string | null {
  const money = (inr: number | null) => (inr === null ? "Not usable" : formatExactMoney(inr));
  if (key === "filed") return entry.filedDate ? formatDate(entry.filedDate) : "Cannot be read";
  if (key === "revenue" && entry.account) return money(entry.account.revenueInr);
  if (key === "profit" && entry.account) return money(entry.account.profitInr);
  return null;
}

export function FilingDetails({ entry, findings, onNavigate }: Props) {
  const linked = findings.filter((finding) => entry.findingIds.includes(finding.id));
  const fields = entry.raw && typeof entry.raw === "object" && !Array.isArray(entry.raw)
    ? Object.entries(entry.raw)
    : [["Record", entry.raw] as const];
  return (
    <div className="filing-details">
      <p><strong>{STATUS_LABELS[entry.status]}.</strong> {entry.statusReason}</p>
      {entry.issues.length > 0 && (
        <ul className="issues">{entry.issues.map((issue) => <li key={`${issue.code}-${issue.field}`}>{issue.message}</li>)}</ul>
      )}
      <table className="fields">
        <caption>Record {entry.sourceIndex + 1} in the source file</caption>
        <thead><tr><th scope="col">Field</th><th scope="col">As supplied</th><th scope="col">Read as</th></tr></thead>
        <tbody>
          {fields.map(([key, value]) => (
            <tr key={key}><th scope="row">{fieldName(key)}</th><td>{asSupplied(value)}</td><td>{readAs(entry, key) ?? <span className="same">Same</span>}</td></tr>
          ))}
        </tbody>
      </table>
      {linked.length > 0 && (
        <div className="linked">
          <p>Related checks</p>
          <ul>
            {linked.map((finding) => (
              <li key={finding.id}><a href={`#${findingAnchor(finding.id)}`} onClick={onNavigate}>{finding.title}</a></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
