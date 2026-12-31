import { ChevronDown } from "lucide-react";
import { lazy, Suspense } from "react";
import type { CompanyViewModel, DerivedMetric, FinancialYearRow } from "../engine/types";
import { formatExactMoney, formatPercent, formatPerHundred } from "../utils/currency";
import { displayYear } from "../utils/dates";
import { ChartBoundary } from "./ChartBoundary";
import { FilingTag } from "./FilingTag";
import { Section } from "./Section";
import { useNearViewport } from "./useNearViewport";

const FinancialCharts = lazy(() => import("./FinancialCharts"));

export function Money({ model }: { model: CompanyViewModel }) {
  const { ref: chartsRef, near } = useNearViewport<HTMLDivElement>();
  const { financials: rows, overview } = model;
  const flaggedYears = model.findings
    .filter((finding) => finding.code === "UNUSUAL_REVENUE_MOVEMENT")
    .flatMap((finding) => finding.affectedFinancialYears);
  return (
    <Section id="money" title="Money"
      intro="Revenue is what the company earned. Profit is what was left after its costs. Each year runs from April to March, and ₹1 crore is ₹100 lakh.">
      {rows.length === 0 ? <p className="empty">The supplied filings contain no accounts to chart.</p> : (
        <>
          <div ref={chartsRef}>
            <ChartBoundary>
              <Suspense fallback={<ChartPlaceholder />}>
                {near
                  ? <FinancialCharts rows={rows} flaggedYears={flaggedYears} revenueInsight={overview.revenueInsight} profitInsight={overview.profitInsight} />
                  : <ChartPlaceholder />}
              </Suspense>
            </ChartBoundary>
          </div>
          <details className="panel exact">
            <summary><ChevronDown aria-hidden size={18} /> Exact figures for every year</summary>
            <table className="figures" aria-label="Financial figures by year">
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">Revenue <span className="sub">and change</span></th>
                  <th scope="col">Profit or loss <span className="sub">per ₹100 of revenue</span></th>
                  <th scope="col">Filing</th>
                </tr>
              </thead>
              <tbody>{rows.map((row) => <YearRow key={row.financialYear} row={row} />)}</tbody>
            </table>
            <p className="table-note">
              Revenue and profit are as reported. The change and the amount per ₹100 are worked out by this page. “Change” compares revenue with the year before. “n/a” means there is no figure to compare it with. What was kept from every
              ₹100 is also called the profit margin.
            </p>
          </details>
        </>
      )}
    </Section>
  );
}

/** Holds the same space as the charts, so nothing moves when they arrive. */
function ChartPlaceholder() {
  return (
    <div className="charts" role="status">
      <p className="chart">Loading charts…</p>
      <div className="chart" />
    </div>
  );
}

function YearRow({ row }: { row: FinancialYearRow }) {
  if (row.revenueInr === null && row.profitInr === null) {
    return (
      <tr className="gap-row">
        <th scope="row">{displayYear(row.financialYear)}</th>
        <td colSpan={3}>No data. {row.reason}</td>
      </tr>
    );
  }
  const money = (inr: number | null) => (inr === null ? "n/a" : formatExactMoney(inr));
  const change = <Derived metric={row.revenueGrowthPct} format={(value) => `${value > 0 ? "+" : ""}${formatPercent(value)}`} />;
  const kept = <Derived metric={row.marginPct} format={formatPerHundred} />;
  return (
    <tr>
      <th scope="row">{displayYear(row.financialYear)}</th>
      <td>{money(row.revenueInr)} <span className="sub">{change}</span></td>
      <td>{money(row.profitInr)} <span className="sub">{kept}</span></td>
      <td>{row.selectedFilingId && <FilingTag filingId={row.selectedFilingId} />}</td>
    </tr>
  );
}

function Derived({ metric, format }: { metric: DerivedMetric; format: (value: number) => string }) {
  if (metric.value === null) {
    return <span className="na" title={metric.unavailableReason}>n/a<span className="sr-only">. {metric.unavailableReason}</span></span>;
  }
  return <>{format(metric.value)}</>;
}
