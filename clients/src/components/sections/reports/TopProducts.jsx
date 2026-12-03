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

const shorten = (text) => (text.length > 16 ? `${text.slice(0, 15)}…` : text);

// products = [{ productId, name, sku, units, revenue }] sorted by revenue
export default function TopProducts({ products }) {
  return (
    <Panel
      title="Top products"
      empty={products.length === 0}
      emptyMessage="Best sellers will appear here once there are completed sales."
    >
      <div
        role="img"
        aria-label={`Top ${products.length} products by revenue. Best seller: ${products[0]?.name}, ${formatCurrency(products[0]?.revenue)}`}
        className="w-full"
        style={{ height: Math.max(220, products.length * 56) }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={products} layout="vertical" margin={{ top: 4, right: 52, left: 4, bottom: 4 }}>
            <CartesianGrid stroke="#dde5da" strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={formatCompactCurrency}
              tick={{ fill: "#5f6f65", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              tickFormatter={shorten}
              tick={{ fill: "#1f2a24", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={110}
            />
            <Tooltip
              labelFormatter={(name, payload) => {
                const item = payload?.[0]?.payload;
                return item ? `${name} (${item.sku}) · ${item.units} units` : name;
              }}
              formatter={(value) => [formatCurrency(value), "Revenue"]}
              contentStyle={{ borderRadius: 8, borderColor: "#dde5da", fontSize: 12 }}
            />
            <Bar dataKey="revenue" fill="#3f7d5c" radius={[0, 5, 5, 0]} maxBarSize={24}>
              <LabelList
                dataKey="revenue"
                position="right"
                formatter={formatCompactCurrency}
                style={{ fill: "#1f2a24", fontSize: 11, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}