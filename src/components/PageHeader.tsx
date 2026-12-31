import { useActiveSection } from "./useActiveSection";

const LINKS = [
  ["overview", "Summary"], ["money", "Money"], ["years", "Year by year"], ["checks", "Checks"], ["filings", "Filings"],
] as const;
const SECTION_IDS = LINKS.map(([id]) => id);

export function PageHeader() {
  const active = useActiveSection(SECTION_IDS);
  return (
    <header className="page-header">
      <div className="wrap page-header-inner">
        <a className="wordmark" href="#overview" translate="no">FileSure</a>
        <span className="synthetic">Synthetic dataset</span>
        <nav aria-label="Page sections">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
