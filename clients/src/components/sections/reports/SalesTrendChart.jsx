import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Panel from "../../ui/Panel";
import { formatCompactCurrency, formatCurrency, formatShortDate } from "../../../utils/formatters";
import { useLanguage } from "../../../hooks/useLanguage";

// series = [{ date, total, count }], one entry per day.
// Revenue is the area (left axis); the number of sales is the dashed line (right axis).
export default function SalesTrendChart({ series }) {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-US";
  const revenue = series.reduce((sum, day) => sum + day.total, 0);
  const sales = series.reduce((sum, day) => sum + day.count, 0);

  return (
    <Panel title="Revenue and sales by day">
      <div
        role="img"
        aria-label={t("Revenue and number of sales per day from {{from}} to {{to}}: {{revenue}} from {{sales}} completed sales", {
          from: formatShortDate(series[0].date, locale),
          to: formatShortDate(series[series.length - 1].date, locale),
          revenue: formatCurrency(revenue, locale),
          sales: sales.toLocaleString(locale),
        })}
        className="h-72 w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={series} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="reportRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3f7d5c" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3f7d5c" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(date) => formatShortDate(date, locale)}
              tick={{ fill: "var(--color-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              yAxisId="revenue"
              tickFormatter={(value) => formatCompactCurrency(value, locale)}
              tick={{ fill: "var(--color-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={56}
            />
            <YAxis
              yAxisId="sales"
              orientation="right"
              allowDecimals={false}
              tick={{ fill: "var(--color-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={32}
            />
            <Tooltip
              labelFormatter={(date) => formatShortDate(date, locale)}
              formatter={(value, name) => [name === "Revenue" ? formatCurrency(value, locale) : value, t(name)]}
              contentStyle={{ borderRadius: 8, borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)", color: "var(--color-ink)", fontSize: 12 }}
            />
            <Legend formatter={(value) => t(value)} wrapperStyle={{ fontSize: 12 }} />
            <Area
              yAxisId="revenue"
              type="monotone"
              dataKey="total"
              name="Revenue"
              stroke="#3f7d5c"
              strokeWidth={2.5}
              fill="url(#reportRevenueFill)"
              activeDot={{ r: 5 }}
            />
            <Line
              yAxisId="sales"
              type="monotone"
              dataKey="count"
              name="Sales"
              stroke="#d9a441"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              activeDot={{ r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}