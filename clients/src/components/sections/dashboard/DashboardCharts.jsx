import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const money = (value) =>
  new Intl.NumberFormat("en-EG", { style: "currency", currency: "EGP" }).format(Number(value) || 0);

export function SalesChart({ trend }) {
  const max = Math.max(...trend.map((item) => Number(item.total) || 0), 0);
  const dateLabel = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return (
    <div>
      <div className="mb-2 flex justify-between text-xs text-muted">
        <span>Daily sales</span>
        <span>Peak: {money(max)}</span>
      </div>
      <div role="img" aria-label="Completed sales chart for the last 30 days" className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3f7d5c" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3f7d5c" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#dde5da" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={dateLabel}
              tick={{ fill: "#5f6f65", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              tickFormatter={(value) => new Intl.NumberFormat("en", { notation: "compact" }).format(value)}
              tick={{ fill: "#5f6f65", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={42}
              allowDecimals={false}
            />
            <Tooltip
              labelFormatter={(date) => dateLabel(date)}
              formatter={(value) => [money(value), "Sales"]}
              contentStyle={{ borderRadius: 8, borderColor: "#dde5da", fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#3f7d5c"
              strokeWidth={2.5}
              fill="url(#salesFill)"
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StockCategoryChart({ categories }) {
  return (
    <div
      role="img"
      aria-label="Inventory quantity by category"
      className="w-full"
      style={{ height: Math.max(200, categories.length * 48) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={categories}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
        >
          <CartesianGrid stroke="#dde5da" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#5f6f65", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "#1f2a24", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={100}
          />
          <Tooltip
            formatter={(value) => [`${Number(value).toLocaleString()} units`, "Stock"]}
            contentStyle={{ borderRadius: 8, borderColor: "#dde5da", fontSize: 12 }}
          />
          <Bar dataKey="quantity" fill="#3f7d5c" radius={[0, 5, 5, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LowStockChart({ items }) {
  return (
    <div
      role="img"
      aria-label="Low-stock products compared with their reorder levels"
      className="w-full"
      style={{ height: Math.max(220, items.length * 56) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={items}
          layout="vertical"
          barGap={2}
          margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
        >
          <CartesianGrid stroke="#dde5da" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#5f6f65", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "#1f2a24", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={120}
          />
          <Tooltip
            formatter={(value, name) => [
              `${Number(value).toLocaleString()} units`,
              name === "quantity" ? "On hand" : "Reorder level",
            ]}
            contentStyle={{ borderRadius: 8, borderColor: "#dde5da", fontSize: 12 }}
          />
          <Legend
            formatter={(value) => value === "quantity" ? "On hand" : "Reorder level"}
            wrapperStyle={{ fontSize: 12 }}
          />
          <Bar dataKey="quantity" name="quantity" fill="#c65d4e" radius={[0, 4, 4, 0]} maxBarSize={16} />
          <Bar dataKey="reorderLevel" name="reorderLevel" fill="#d9a441" radius={[0, 4, 4, 0]} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
