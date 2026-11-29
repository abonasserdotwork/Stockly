import { ArrowDownToLine, ArrowUpFromLine, Clock3 } from "lucide-react";
import ErrorState from "../../ui/ErrorState";
import Pagination from "../../ui/Pagination";

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function StockMovementHistory({
  movements,
  isLoading,
  error,
  onRetry,
  pagination,
  onPageChange,
}) {
  const firstLoad = isLoading && movements.length === 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <div className="flex items-center gap-3 border-b border-border px-5 py-5 lg:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Clock3 size={18} aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink">Stock movement history</h2>
          <p className="mt-1 text-sm text-muted">A running log of every recorded stock change.</p>
        </div>
      </div>

      {firstLoad ? (
        <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading stock history">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-10 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="p-5">
          <ErrorState title="Unable to load stock history" message={error} onRetry={onRetry} />
        </div>
      ) : (
        <div className={`overflow-x-auto ${isLoading ? "opacity-60 transition" : ""}`} aria-busy={isLoading}>
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-page/70 text-xs uppercase tracking-[0.08em] text-muted">
              <tr>
                <th scope="col" className="px-6 py-3.5 font-semibold">Product</th>
                <th scope="col" className="px-4 py-3.5 font-semibold">Reason</th>
                <th scope="col" className="px-4 py-3.5 text-right font-semibold">Change</th>
                <th scope="col" className="px-4 py-3.5 text-right font-semibold">Stock after</th>
                <th scope="col" className="px-6 py-3.5 text-right font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {movements.map((movement) => (
                <tr key={movement.id} className="transition-colors hover:bg-page/60">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-ink">{movement.product?.name ?? "Unknown product"}</p>
                    {movement.product?.sku && (
                      <p className="mt-0.5 text-xs tracking-wide text-muted">{movement.product.sku}</p>
                    )}
                  </td>
                  <td className="px-4 py-4 text-muted">{movement.reason}</td>
                  <td className={`px-4 py-4 text-right font-bold ${movement.change > 0 ? "text-success" : "text-danger"}`}>
                    <span className="inline-flex items-center justify-end gap-1">
                      {movement.change > 0
                        ? <ArrowDownToLine size={14} aria-hidden="true" />
                        : <ArrowUpFromLine size={14} aria-hidden="true" />}
                      {movement.change > 0 ? "+" : ""}{movement.change}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-ink">{movement.quantityAfter}</td>
                  <td className="px-6 py-4 text-right text-xs text-muted">{formatDate(movement.createdAt)}</td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-sm text-muted">
                    No stock movements have been recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {!error && !firstLoad && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={onPageChange}
        />
      )}
    </section>
  );
}