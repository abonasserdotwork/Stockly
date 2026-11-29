import Panel from "../../ui/Panel";
import { formatCurrency } from "../../../utils/formatters";

// products = [{ productId, name, sku, units, revenue }] sorted by revenue
export default function TopProducts({ products }) {
  const max = Math.max(...products.map((p) => p.revenue), 1);

  return (
    <Panel
      title="Top products"
      empty={products.length === 0}
      emptyMessage="Best sellers will appear here once there are completed sales."
    >
      <ul className="space-y-5">
        {products.map((product) => (
          <li key={product.productId}>
            <div className="mb-2 flex items-start justify-between gap-4 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{product.name}</p>
                <p className="text-xs text-muted">
                  {product.sku} · {product.units} units
                </p>
              </div>
              <span className="shrink-0 font-semibold text-ink">{formatCurrency(product.revenue)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-page" aria-hidden="true">
              <div className="h-full rounded-full bg-chart-1" style={{ width: `${(product.revenue / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}