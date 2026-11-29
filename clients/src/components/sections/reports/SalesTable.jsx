import { CircleCheck, CircleX } from "lucide-react";
import Card from "../../ui/Card";
import Badge from "../../ui/Badge";
import Pagination from "../../ui/Pagination";
import { formatCurrency, formatDateTime } from "../../../utils/formatters";

export default function SalesTable({ sales, pagination, onPageChange, isLoading }) {
  return (
    <Card as="section" className="overflow-hidden">
      <div className="border-b border-border p-5">
        <h2 className="text-lg font-semibold text-ink">Sales in this period</h2>
        <p className="mt-1 text-sm text-muted">Completed and cancelled sales, newest first.</p>
      </div>

      <div className={`overflow-x-auto ${isLoading ? "opacity-60 transition" : ""}`} aria-busy={isLoading}>
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="text-sm font-semibold text-muted">
              <th scope="col" className="px-4 py-3">Invoice</th>
              <th scope="col" className="px-4 py-3">Date</th>
              <th scope="col" className="px-4 py-3 text-right">Items</th>
              <th scope="col" className="px-4 py-3 text-right">Total</th>
              <th scope="col" className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => {
              const cancelled = sale.status === "cancelled";
              return (
                <tr key={sale.id} className="border-t border-border transition hover:bg-page">
                  <td className="px-4 py-3 font-semibold">{sale.invoiceNo}</td>
                  <td className="px-4 py-3 text-sm text-muted">{formatDateTime(sale.createdAt)}</td>
                  <td className="px-4 py-3 text-right text-sm">{sale.itemsCount}</td>
                  <td className={`px-4 py-3 text-right text-sm font-semibold ${cancelled ? "text-muted line-through" : ""}`}>
                    {formatCurrency(sale.total)}
                  </td>
                  <td className="px-4 py-3">
                    {cancelled ? (
                      <Badge tone="danger" icon={CircleX} label="Cancelled" />
                    ) : (
                      <Badge tone="success" icon={CircleCheck} label="Completed" />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        limit={pagination.limit}
        onPageChange={onPageChange}
      />
    </Card>
  );
}