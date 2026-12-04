import { useLanguage } from "../../../hooks/useLanguage";
import { money } from "./salesOrderUtils";

export default function SalesOrdersTable({ orders, locale, isAdmin, onPrint, onCancel }) {
  const { t } = useLanguage();

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="text-sm font-semibold text-muted">
            <th className="px-4 py-3">{t("Invoice")}</th>
            <th className="px-4 py-3">{t("Customer")}</th>
            <th className="hidden px-4 py-3 md:table-cell">{t("Date")}</th>
            <th className="px-4 py-3">{t("Items")}</th>
            <th className="px-4 py-3">{t("Total")}</th>
            <th className="px-4 py-3">{t("Status")}</th>
            <th className="px-4 py-3 text-right">{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-border transition hover:bg-page">
              <td className="px-4 py-3 font-semibold">{order.invoiceNumber}</td>
              <td className="px-4 py-3">
                <p>{order.customerName || t("Walk-in customer")}</p>
                {order.customerPhone && <p className="text-xs text-muted">{order.customerPhone}</p>}
              </td>
              <td className="hidden px-4 py-3 text-sm text-muted md:table-cell">
                {new Date(order.createdAt).toLocaleDateString(locale)}
              </td>
              <td className="px-4 py-3">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
              <td className="px-4 py-3 font-semibold">{money(order.total, locale)}</td>
              <td className="px-4 py-3">
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${order.status === "completed" ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
                  {t(order.status === "completed" ? "Completed" : "Cancelled")}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => onPrint(order)}
                  className="mr-1 rounded-lg border border-primary px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/10"
                >
                  {t("Print")}
                </button>
                {isAdmin && order.status === "completed" && (
                  <button
                    type="button"
                    onClick={() => onCancel(order)}
                    className="rounded-lg border border-danger px-3 py-1.5 text-sm font-semibold text-danger hover:bg-danger-soft"
                  >
                    {t("Cancel")}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
