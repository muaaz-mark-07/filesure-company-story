import { CircleAlert, CircleCheck, Flag } from "lucide-react";
import type { CompanyViewModel, DataFinding } from "../engine/types";
import { FilingTag } from "./FilingTag";
import { keepTogether } from "./keepTogether";
import { findingAnchor, needsReview } from "./labels";
import { Section } from "./Section";

export function Checks({ model }: { model: CompanyViewModel }) {
  const review = model.findings.filter(needsReview);
  const handled = model.findings.filter((finding) => !needsReview(finding));
  return (
    <Section id="checks" title="Checks"
      intro="Problems found in the filings, and what this page did about each one. They are reasons to look closer, not proof that anything is wrong.">
      {model.findings.length === 0 && <p className="empty">The checks found nothing to report.</p>}
      {review.length > 0 && <CheckGroup title="For you to check" findings={review} />}
      {handled.length > 0 && <CheckGroup title="Already dealt with" findings={handled} />}
    </Section>
  );
}

function CheckGroup({ title, findings }: { title: string; findings: DataFinding[] }) {
  return (
    <div className="finding-group">
      <h3>{title} <span className="count">{findings.length}</span></h3>
      <div className="finding-list">{findings.map((finding) => <Check key={finding.id} finding={finding} />)}</div>
    </div>
  );
}

function Check({ finding }: { finding: DataFinding }) {
  const review = needsReview(finding);
  const Icon = !review ? CircleCheck : finding.severity === "critical" ? CircleAlert : Flag;
  const answers = [
    ["Why it matters", finding.whyItMatters],
    ["What this page did", finding.handling],
    ["What is still unknown", finding.uncertainty],
    ...(review ? [["What you can do", finding.recommendedReview]] : []),
  ];
  return (
    <article id={findingAnchor(finding.id)} className={`finding finding-${review ? finding.severity : "handled"}`} tabIndex={-1}>
      <Icon aria-hidden size={20} className="finding-icon" />
      <div className="finding-lead">
        <h4>{keepTogether(finding.title)}</h4>
        <p>{keepTogether(finding.explanation)}</p>
      </div>
      <dl className="evidence" aria-label="Evidence">
        {finding.evidence.map((item, index) => (
          <div key={`${item.sourceIndex}-${index}`}>
            <dt>{keepTogether(item.label)}</dt>
            <dd><strong>{keepTogether(item.value)}</strong> <FilingTag filingId={item.filingId} /></dd>
          </div>
        ))}
      </dl>
      <dl className="answers">
        {answers.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}
      </dl>
      <p className="rule">How it was found: {finding.rule}</p>
    </article>
  );
}
