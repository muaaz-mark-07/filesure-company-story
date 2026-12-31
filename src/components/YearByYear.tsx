import { Building2, FileQuestion, Flag, Landmark, PieChart, UserMinus, UserPlus, type LucideIcon } from "lucide-react";
import type { CompanyViewModel, DataFinding, TimelineEvent, YearChapter } from "../engine/types";
import { formatMoney } from "../utils/currency";
import { displayYear, formatDate } from "../utils/dates";
import { FilingTag } from "./FilingTag";
import { keepTogether } from "./keepTogether";
import { findingAnchor, needsReview, STATUS_LABELS } from "./labels";
import { Section } from "./Section";
import { useUrlFilters } from "./useUrlFilters";

const ICONS: Record<string, LucideIcon> = {
  Incorporation: Building2, "Share allotment": PieChart, "Loan registered": Landmark, "Loan repaid": Landmark,
  "Director joined": UserPlus, "Director left": UserMinus,
};
const URL_KEYS = ["show"] as const;

export function YearByYear({ model }: { model: CompanyViewModel }) {
  const [filters, setFilters] = useUrlFilters(URL_KEYS);
  const eventsOnly = filters.show === "events";
  const chapters = eventsOnly ? model.years.filter((chapter) => chapter.events.length) : model.years;
  return (
    <Section id="years" title="Year by year"
      intro="What the filings say about each year. Events are placed by the date they were filed, which can be later than the day they happened.">
      {model.years.length + model.unplaced.length === 0 ? <p className="empty">There are no filings to tell a story from.</p> : (
        <>
          <div className="segments" role="group" aria-label="Choose what to show">
            <button type="button" aria-pressed={!eventsOnly} onClick={() => setFilters({ show: "" })}>Whole story</button>
            <button type="button" aria-pressed={eventsOnly} onClick={() => setFilters({ show: "events" })}>Company events only</button>
          </div>
          <ol className="years">
            {chapters.map((chapter) => (
              <Chapter key={chapter.financialYear} chapter={chapter} findings={model.findings} eventsOnly={eventsOnly} />
            ))}
          </ol>
          {chapters.length === 0 && <p className="empty">No company events can be placed in a year.</p>}
          {model.unplaced.length > 0 && (
            <div className="unplaced">
              <h3>Filings with no readable date or year</h3>
              <Events events={model.unplaced} />
            </div>
          )}
        </>
      )}
    </Section>
  );
}

function Chapter({ chapter, findings, eventsOnly }: { chapter: YearChapter; findings: DataFinding[]; eventsOnly: boolean }) {
  const ids = new Set([...(eventsOnly ? [] : chapter.findingIds), ...chapter.events.flatMap((event) => event.findingIds)]);
  const flags = findings.filter((finding) => needsReview(finding) && ids.has(finding.id));
  return (
    <li className={chapter.status === "reported" || eventsOnly ? "year" : "year year-gap"}>
      <h3>{keepTogether(displayYear(chapter.financialYear))}</h3>
      <div className="year-text">
        {!eventsOnly && (
          <>
            <h4>{chapter.headline}</h4>
            <p>{keepTogether(chapter.details.join(" "))}</p>
          </>
        )}
        {chapter.events.length > 0 && <Events events={chapter.events} />}
        {flags.map((finding) => (
          <a key={finding.id} className="year-flag" href={`#${findingAnchor(finding.id)}`}>
            <Flag aria-hidden size={15} /> <span>Check: {keepTogether(finding.title)}</span>
          </a>
        ))}
      </div>
      {!eventsOnly && chapter.filings.length > 0 && (
        <div className="year-side">
          <dl>
            {chapter.revenueInr !== null && <div><dt>Revenue</dt><dd>{formatMoney(chapter.revenueInr)}</dd></div>}
            {chapter.profitInr !== null && (
              <div className={chapter.profitInr < 0 ? "loss" : undefined}>
                <dt>{chapter.profitInr < 0 ? "Loss" : "Profit"}</dt><dd>{formatMoney(Math.abs(chapter.profitInr))}</dd>
              </div>
            )}
          </dl>
          <ul className="year-filings" aria-label={`Filings for ${displayYear(chapter.financialYear)}`}>
            {chapter.filings.map((event) => (
              <li key={event.sourceIndex}>
                {event.status === "used" || event.status === "recorded" ? event.form : `${event.form} (${STATUS_LABELS[event.status].toLowerCase()})`}
                {" "}<FilingTag filingId={event.filingId} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

function Events({ events }: { events: TimelineEvent[] }) {
  return (
    <ul className="events">
      {events.map((event) => {
        const Icon = ICONS[event.form] ?? FileQuestion;
        return (
          <li key={event.sourceIndex}>
            <Icon aria-hidden size={18} />
            <div>
              <p><strong>{event.title}</strong> {keepTogether(event.description)}</p>
              <p className="event-meta">
                {event.filedDate ? <span>Filed <time dateTime={event.filedDate}>{formatDate(event.filedDate)}</time></span> : <span>No readable date</span>}
                <FilingTag filingId={event.filingId} />
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
