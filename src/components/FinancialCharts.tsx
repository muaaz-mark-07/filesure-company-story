import { Bar, BarChart, CartesianGrid, LabelList, Rectangle, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { FinancialYearRow } from "../engine/types";
import { formatExactMoney, formatMoney, UNIT_TO_INR } from "../utils/currency";
import { displayYear } from "../utils/dates";
import { useOpenFiling } from "./filingContext";
import { keepTogether } from "./keepTogether";

type Measure = "revenueInr" | "profitInr";
/** Room for a two-line year label such as "24 / -25", in pixels. */
const MIN_TICK_WIDTH = 19;

type Point = { row: FinancialYearRow; year: string; value: number | null };

const toLakhs = (inr: number) => inr / UNIT_TO_INR.lakhs;
/** "11.25 crore": the caption already says the amounts are in rupees. */
const spoken = (lakhs: number) => (lakhs === 0 ? "0" : formatMoney(lakhs * UNIT_TO_INR.lakhs).replace("₹", ""));

export default function FinancialCharts({ rows, flaggedYears, revenueInsight, profitInsight }: {
  rows: FinancialYearRow[]; flaggedYears: string[]; revenueInsight: string; profitInsight: string;
}) {
  const last = rows.findLast((row) => row.revenueInr !== null)?.financialYear;
  const losses = rows.filter((row) => (row.profitInr ?? 0) < 0).map((row) => row.financialYear);
  return (
    <div className="charts">
      <Chart title="Revenue" insight={revenueInsight} measure="revenueInr" rows={rows} labelled={[...flaggedYears, last]} />
      <Chart title="Profit or loss" insight={profitInsight} measure="profitInr" rows={rows} labelled={[...losses, last]} />
    </div>
  );
}

function Chart(props: { title: string; insight: string; measure: Measure; rows: FinancialYearRow[]; labelled: Array<string | undefined> }) {
  const { title, insight, measure, rows, labelled } = props;
  const openFiling = useOpenFiling();
  const points = rows.map((row): Point => {
    const inr = row[measure];
    return { row, year: row.financialYear, value: inr === null ? null : toLakhs(inr) };
  });

  const description = `${insight} ${points.map((point) =>
    `${displayYear(point.year)}: ${point.value === null ? "no data" : formatMoney(point.row[measure] ?? 0)}`).join(", ")}. The table of exact figures has the same data.`;

  return (
    <figure className="chart">
      <figcaption><strong>{title}</strong> in ₹ lakh and ₹ crore <span>{keepTogether(insight)}</span></figcaption>
      <div className="chart-plot">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 34, right: 16, bottom: 0, left: 0 }} title={`${title} by financial year`} desc={description}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            {/* A tinted column marks a year with no figure, so the gap reads as missing and not as zero. */}
            {points.filter((point) => point.value === null).map((point) => (
              <ReferenceArea key={point.year} x1={point.year} x2={point.year} className="chart-missing" fill="var(--review-tint)" fillOpacity={1} />
            ))}
            <XAxis dataKey="year" interval={0} tickLine={false} axisLine={false} height={50} tick={<YearTick points={points} />} />
            <YAxis width={74} tickLine={false} axisLine={false} tick={{ fill: "var(--muted)", fontSize: 11.5 }}
              tickFormatter={spoken} />
            <ReferenceLine y={0} stroke="var(--muted)" />
            <Tooltip cursor={{ fill: "var(--tint)" }} isAnimationActive={false} content={<ChartTooltip title={title} />} />
            <Bar
              dataKey="value" name={title} maxBarSize={24} isAnimationActive={false}
              shape={(shape) => (
                <Rectangle {...shape} radius={[4, 4, 0, 0]} cursor="pointer"
                  fill={((shape.payload as Point).value ?? 0) < 0 ? "var(--loss)" : "var(--accent)"} />
              )}
              onClick={(_bar, index) => {
                const filingId = points[index]?.row.selectedFilingId;
                if (filingId) openFiling(filingId);
              }}
            >
              <LabelList dataKey="value" content={(label) => {
                const point = points[label.index ?? -1];
                if (!point || point.value === null || !labelled.includes(point.year)) return null;
                const [x, y, width, height] = [label.x, label.y, label.width, label.height].map(Number) as [number, number, number, number];
                const top = Math.min(y, y + height);
                const bottom = Math.max(y, y + height);
                // Narrow columns stack the amount over its unit. A loss has no free space there, and the caption names its year.
                const narrow = width < 24;
                if (narrow && point.value < 0) return null;
                const lines = narrow ? spoken(point.value).split(" ") : [spoken(point.value)];
                const firstLine = point.value < 0 ? bottom + 14 : top - 6 - (lines.length - 1) * 12;
                return (
                  <text textAnchor="middle" className="chart-label">
                    {lines.map((line, index) => <tspan key={line} x={x + width / 2} y={firstLine + index * 12}>{line}</tspan>)}
                  </text>
                );
              }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

/** Year label, split over two lines when columns are narrow, with "No data" under any year that has no figure. */
function YearTick(props: { x?: number; y?: number; width?: number; index?: number; points: Point[] }) {
  const point = props.points[props.index ?? -1];
  if (!point) return null;
  const column = (props.width ?? Infinity) / props.points.length;
  const narrow = column < 44;
  const year = displayYear(point.year);
  // With many years, only every second, third or later one is named, counting back from the latest.
  const step = Math.ceil(MIN_TICK_WIDTH / column);
  const named = (props.points.length - 1 - (props.index ?? 0)) % step === 0;
  const lines = narrow ? [year.slice(2, 4), year.slice(4)] : [year.slice(2)];
  // One "No data" covers a run of missing years. The tinted columns show how long it is.
  const startsGap = point.value === null && props.points[(props.index ?? 0) - 1]?.value !== null;
  const gapY = (props.y ?? 0) + (narrow ? 36 : 24);
  return (
    <text x={props.x} y={props.y} textAnchor="middle" className="chart-tick">
      {named && lines.map((line, index) => <tspan key={line} x={props.x} dy={index ? "1.15em" : "0.9em"}>{line}</tspan>)}
      {startsGap && <tspan x={props.x} y={gapY} className="chart-gap">No data</tspan>}
    </text>
  );
}

function ChartTooltip(props: { title: string; active?: boolean; payload?: ReadonlyArray<{ payload?: Point }>; label?: unknown }) {
  const point = props.payload?.[0]?.payload;
  if (!props.active || !point) return null;
  // Announced as arrow keys move through the years, as the Recharts accessibility guide asks of custom tooltips.
  if (point.value === null) {
    return <div className="chart-tooltip" role="status" aria-live="assertive"><strong>No data</strong><span>{displayYear(point.year)}</span></div>;
  }
  return (
    <div className="chart-tooltip" role="status" aria-live="assertive">
      <strong>{formatExactMoney(Math.round(point.value * UNIT_TO_INR.lakhs * 100) / 100)}</strong>
      <span>{props.title}, {displayYear(point.year)}</span>
      <span>From filing {point.row.selectedFilingId}. Select to open.</span>
    </div>
  );
}
