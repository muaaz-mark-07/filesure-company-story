import { ChevronDown } from "lucide-react";
import { Fragment, useRef, useState } from "react";
import type { CompanyViewModel, RegisterEntry } from "../engine/types";
import { displayYear, formatDate } from "../utils/dates";
import { FilingDetails } from "./FilingDetails";
import { STATUS_LABELS } from "./labels";
import { Section } from "./Section";
import { useUrlFilters } from "./useUrlFilters";

const URL_KEYS = ["q", "type", "year", "status"] as const;
const NO_FILTERS = { q: "", type: "", year: "", status: "" };
const unique = (values: Array<string | null>) => [...new Set(values.filter((value) => value !== null))].sort();
const rawDate = (value: unknown) => (typeof value === "string" ? value : value === null ? "Not given" : JSON.stringify(value));

export function Register({ model }: { model: CompanyViewModel }) {
  const [urlFilters, setFilters] = useUrlFilters(URL_KEYS);
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set());
  const search = useRef<HTMLInputElement>(null);
  const { register } = model;
  // The button disappears once used, so focus moves to the search box.
  const clear = () => {
    setFilters(NO_FILTERS);
    search.current?.focus();
  };

  const options = {
    type: unique(register.map((entry) => entry.form)),
    year: unique(register.map((entry) => entry.financialYear)),
    status: unique(register.map((entry) => entry.status)),
  };
  // The address can be edited by hand, so a value that is not on offer counts as no filter.
  const known = (name: keyof typeof options) => (options[name].includes(urlFilters[name]) ? urlFilters[name] : "");
  const filters = { q: urlFilters.q, type: known("type"), year: known("year"), status: known("status") };
  const filtered = Object.values(filters).some(Boolean);
  const query = filters.q.trim().toLowerCase();
  const visible = register.filter((entry) =>
    (!query || `${entry.ref} ${entry.form}`.toLowerCase().includes(query))
    && (!filters.type || entry.form === filters.type)
    && (!filters.year || entry.financialYear === filters.year)
    && (!filters.status || entry.status === filters.status));
  const toggle = (index: number) => setExpanded((current) => {
    const next = new Set(current);
    if (!next.delete(index)) next.add(index);
    return next;
  });

  return (
    <Section id="filings" title="Filings" intro="Every record behind this page, exactly as supplied, including duplicates and replaced versions.">
      <div className="filters" role="search" aria-label="Filter filings">
        <label>Search by ID or type
          <input ref={search} type="search" name="q" autoComplete="off" spellCheck={false} placeholder="S1081 or Accounts…"
            value={filters.q} onChange={(event) => setFilters({ q: event.target.value })} />
        </label>
        <Select label="Type" name="type" value={filters.type} onChange={(type) => setFilters({ type })} options={options.type} />
        <Select label="Financial year" name="year" value={filters.year} onChange={(year) => setFilters({ year })} options={options.year} text={displayYear} />
        <Select label="Status" name="status" value={filters.status} onChange={(status) => setFilters({ status })}
          options={options.status}
          text={(value) => STATUS_LABELS[value as RegisterEntry["status"]]} />
      </div>
      <div className="result-row">
        <p role="status">Showing {visible.length} of {register.length} records</p>
        {filtered && <button type="button" className="text-button" onClick={clear}>Clear filters</button>}
      </div>
      {visible.length === 0 ? (
        <p className="empty">
          {register.length === 0 ? "The source file contains no filings." : "No filings match these filters. Clear them to see every record."}
        </p>
      ) : (
        <table className="panel register">
          <thead>
            <tr>
              <th scope="col">Filing</th><th scope="col">Type</th><th scope="col" className="wide">Date as supplied</th>
              <th scope="col" className="wide">Date read as</th><th scope="col" className="wide">Financial year</th><th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((entry) => {
              const open = expanded.has(entry.sourceIndex);
              const detailsId = `record-${entry.sourceIndex}`;
              return (
                <Fragment key={entry.sourceIndex}>
                  <tr>
                    <th scope="row">
                      <button type="button" className="row-toggle" aria-expanded={open} aria-controls={open ? detailsId : undefined}
                        aria-label={`${entry.ref}, record ${entry.sourceIndex + 1}, details`} onClick={() => toggle(entry.sourceIndex)}>
                        <ChevronDown aria-hidden size={16} /> {entry.ref}
                      </button>
                    </th>
                    <td>{entry.form}</td>
                    <td className="wide">{rawDate(entry.filedRaw)}</td>
                    <td className="wide">{entry.filedDate ? formatDate(entry.filedDate) : "Cannot be read"}</td>
                    <td className="wide">{entry.financialYear ? displayYear(entry.financialYear) : "None"}</td>
                    <td><span className={`status status-${entry.status}`}>{STATUS_LABELS[entry.status]}</span></td>
                  </tr>
                  {open && (
                    <tr id={detailsId} className="details-row">
                      <td colSpan={6}><FilingDetails entry={entry} findings={model.findings} /></td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      )}
    </Section>
  );
}

function Select(props: {
  label: string; name: string; value: string; options: string[]; onChange: (value: string) => void; text?: (value: string) => string;
}) {
  return (
    <label>{props.label}
      <select name={props.name} value={props.value} onChange={(event) => props.onChange(event.target.value)}>
        <option value="">All</option>
        {props.options.map((option) => <option key={option} value={option}>{props.text?.(option) ?? option}</option>)}
      </select>
    </label>
  );
}
