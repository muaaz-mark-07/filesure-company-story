import { Flag } from "lucide-react";
import type { CompanyViewModel, KeyMetric } from "../engine/types";
import { formatMoney, formatPerHundred } from "../utils/currency";
import { displayYear } from "../utils/dates";
import { FilingTags } from "./FilingTag";
import { keepTogether } from "./keepTogether";
import { findingAnchor, needsReview } from "./labels";

/** The one-minute version: one sentence, the latest figures, three short passages and what to check. */
export function Overview({ model }: { model: CompanyViewModel }) {
  const { overview, summary } = model;
  const reviews = model.findings.filter(needsReview);
  return (
    <section id="overview" className="overview" aria-labelledby="company-name">
      <div className="wrap">
        <h1 id="company-name" translate="no">{model.company}</h1>
        <p className="headline">{keepTogether(overview.headline)}</p>
        <Metrics model={model} />
        {overview.caution && (
          <p className="metrics-flag">
            <Flag aria-hidden size={16} />
            <a href={`#${findingAnchor(overview.caution.findingId)}`}>{keepTogether(overview.caution.text)}</a>
          </p>
        )}
        <div className={reviews.length ? "story-grid" : undefined}>
          <div className="story">
            {overview.beats.map((beat) => (
              <section key={beat.title} aria-label={beat.title}>
                <h2>{beat.title}</h2>
                <div>
                  <p>{keepTogether(beat.text)}</p>
                  <FilingTags filingIds={beat.filingIds} />
                </div>
              </section>
            ))}
          </div>
          {reviews.length > 0 && (
            <aside className="review-panel" aria-labelledby="review-title">
              <h2 id="review-title"><Flag aria-hidden size={17} /> {reviews.length} {reviews.length === 1 ? "thing" : "things"} to check</h2>
              <ul>
                {reviews.map((finding) => (
                  <li key={finding.id}><a href={`#${findingAnchor(finding.id)}`}>{keepTogether(finding.title)}</a></li>
                ))}
              </ul>
            </aside>
          )}
        </div>
        <p className="source-note">
          Based on {summary.rawFilingCount} source records. {summary.reportedYearCount} of {summary.totalYearCount} years have accounts.
          {" "}Select a number such as S1001 to see the filing behind a statement. {model.sourceNote}
        </p>
      </div>
    </section>
  );
}

const format = (metric: KeyMetric, value: number | null) =>
  value === null ? "no data" : metric.unit === "inr" ? formatMoney(value) : formatPerHundred(value);

function Metrics({ model }: { model: CompanyViewModel }) {
  return (
    <dl className="metrics">
      {model.metrics.map((metric) => (
        <div key={metric.key}>
          <dt>{keepTogether(`${metric.label}${metric.financialYear ? `, ${displayYear(metric.financialYear)}` : ""}`)}</dt>
          <dd className="metric-value">{metric.value === null ? "Not available" : format(metric, metric.value)}</dd>
          {metric.previous && (
            <dd className="metric-previous">{displayYear(metric.previous.financialYear)}: {format(metric, metric.previous.value)}</dd>
          )}
          {metric.unavailableReason && <dd className="metric-previous">{metric.unavailableReason}</dd>}
        </div>
      ))}
    </dl>
  );
}
