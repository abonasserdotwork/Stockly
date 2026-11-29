import Panel from "../../ui/Panel";
import { formatCompactCurrency, formatCurrency, formatShortDate } from "../../../utils/formatters";

const W = 640;
const H = 240;
const X0 = 56;
const X1 = 624;
const Y0 = 16;
const Y1 = 200;

// series = [{ date, total, count }], one entry per day
export default function SalesTrendChart({ series }) {
  const n = series.length;
  const max = Math.max(...series.map((d) => d.total), 1);
  const x = (i) => (n === 1 ? (X0 + X1) / 2 : X0 + (i * (X1 - X0)) / (n - 1));
  const y = (value) => Y1 - (value / max) * (Y1 - Y0);

  const line = series.map((d, i) => `${x(i)},${y(d.total)}`).join(" ");
  const area = `${x(0)},${Y1} ${line} ${x(n - 1)},${Y1}`;
  const ticks = [0, max / 2, max];
  const labelIndexes = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
  const anchor = (i) => (i === 0 ? "start" : i === n - 1 ? "end" : "middle");
  const total = series.reduce((sum, d) => sum + d.total, 0);

  return (
    <Panel title="Revenue by day">
      <svg
        className="mt-2 h-auto w-full"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Revenue by day from ${formatShortDate(series[0].date)} to ${formatShortDate(series[n - 1].date)}, ${formatCurrency(total)} in total`}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={X0} x2={X1} y1={y(tick)} y2={y(tick)} className="stroke-border" strokeWidth="1" />
            <text x={X0 - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted text-[11px]">
              {formatCompactCurrency(tick)}
            </text>
          </g>
        ))}
        <polygon points={area} className="fill-primary/10" />
        <polyline points={line} className="fill-none stroke-primary" strokeWidth="2.5" strokeLinejoin="round" />
        {n <= 62 &&
          series.map((d, i) => (
            <circle key={d.date} cx={x(i)} cy={y(d.total)} r="3" className="fill-primary">
              <title>{`${formatShortDate(d.date)}: ${formatCurrency(d.total)} (${d.count} sales)`}</title>
            </circle>
          ))}
        {labelIndexes.map((i) => (
          <text key={i} x={x(i)} y={H - 12} textAnchor={anchor(i)} className="fill-muted text-[11px]">
            {formatShortDate(series[i].date)}
          </text>
        ))}
      </svg>
    </Panel>
  );
}