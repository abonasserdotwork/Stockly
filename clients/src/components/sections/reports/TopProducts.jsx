import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Panel from "../../ui/Panel";
import { formatCompactCurrency, formatCurrency } from "../../../utils/formatters";
import { useLanguage } from "../../../hooks/useLanguage";

const shorten = (text) => (text.length > 16 ? `${text.slice(0, 15)}…` : text);

// products = [{ productId, name, sku, units, revenue }] sorted by revenue
export default function TopProducts({ products }) {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-US";

  return (
    <Panel
      title="Top products"
      empty={products.length === 0}
      emptyMessage="Best sellers will appear here once there are completed sales."
    >
      <div
        role="img"
        aria-label={t("Top {{count}} products by revenue. Best seller: {{name}}, {{revenue}}", {
          count: products.length,
          name: products[0]?.name || t("None yet"),
          revenue: formatCurrency(products[0]?.revenue, locale),
        })}
        className="w-full"
        style={{ height: Math.max(220, products.length * 56) }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={products} layout="vertical" margin={{ top: 4, right: 52, left: 4, bottom: 4 }}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={(value) => formatCompactCurrency(value, locale)}
              tick={{ fill: "var(--color-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              tickFormatter={shorten}
              tick={{ fill: "var(--color-ink)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={110}
            />
            <Tooltip
              labelFormatter={(name, payload) => {
                const item = payload?.[0]?.payload;
                return item ? `${name} (${item.sku}) · ${item.units.toLocaleString(locale)} ${t("units")}` : name;
              }}
              formatter={(value) => [formatCurrency(value, locale), t("Revenue")]}
              contentStyle={{ borderRadius: 8, borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)", color: "var(--color-ink)", fontSize: 12 }}
            />
            <Bar dataKey="revenue" fill="#3f7d5c" radius={[0, 5, 5, 0]} maxBarSize={24}>
              <LabelList
                dataKey="revenue"
                position="right"
                formatter={(value) => formatCompactCurrency(value, locale)}
                style={{ fill: "var(--color-ink)", fontSize: 11, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}