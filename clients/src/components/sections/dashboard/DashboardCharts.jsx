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
import { useLanguage } from "../../../hooks/useLanguage";

const money = (value, locale) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(Number(value) || 0);

export function SalesChart({ trend }) {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-EG";
  const max = Math.max(...trend.map((item) => Number(item.total) || 0), 0);
  const dateLabel = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(locale, { month: "short", day: "numeric" });

  return (
    <div>
      <div className="mb-2 flex justify-between text-xs text-muted">
        <span>{t("Daily sales")}</span>
        <span>{t("Peak: {{amount}}", { amount: money(max, locale) })}</span>
      </div>
      <div role="img" aria-label={t("Completed sales chart for the last 30 days")} className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3f7d5c" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3f7d5c" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={dateLabel}
              tick={{ fill: "var(--color-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              tickFormatter={(value) => new Intl.NumberFormat(locale, { notation: "compact" }).format(value)}
              tick={{ fill: "var(--color-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={42}
              allowDecimals={false}
            />
            <Tooltip
              labelFormatter={(date) => dateLabel(date)}
              formatter={(value) => [money(value, locale), t("Sales")]}
              contentStyle={{ borderRadius: 8, borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)", color: "var(--color-ink)", fontSize: 12 }}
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
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-EG";

  return (
    <div
      role="img"
      aria-label={t("Inventory quantity by category")}
      className="w-full"
      style={{ height: Math.max(200, categories.length * 48) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={categories}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
        >
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "var(--color-ink)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={100}
          />
          <Tooltip
            formatter={(value) => [`${Number(value).toLocaleString(locale)} ${t("units")}`, t("Stock")]}
            contentStyle={{ borderRadius: 8, borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)", color: "var(--color-ink)", fontSize: 12 }}
          />
          <Bar dataKey="quantity" fill="#3f7d5c" radius={[0, 5, 5, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LowStockChart({ items }) {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-EG";

  return (
    <div
      role="img"
      aria-label={t("Low-stock products compared with their reorder levels")}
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
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "var(--color-ink)", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={120}
          />
          <Tooltip
            formatter={(value, name) => [
              `${Number(value).toLocaleString(locale)} ${t("units")}`,
              name === "quantity" ? t("On hand") : t("Reorder level"),
            ]}
            contentStyle={{ borderRadius: 8, borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)", color: "var(--color-ink)", fontSize: 12 }}
          />
          <Legend
            formatter={(value) => value === "quantity" ? t("On hand") : t("Reorder level")}
            wrapperStyle={{ fontSize: 12 }}
          />
          <Bar dataKey="quantity" name="quantity" fill="#c65d4e" radius={[0, 4, 4, 0]} maxBarSize={16} />
          <Bar dataKey="reorderLevel" name="reorderLevel" fill="#d9a441" radius={[0, 4, 4, 0]} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
