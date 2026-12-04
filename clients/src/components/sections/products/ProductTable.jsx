import { Archive, CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import Badge from "../../ui/Badge";
import { formatCurrency } from "../../../utils/formatters";
import { getStockStatus } from "../../../utils/stockStatus";
import { useLanguage } from "../../../hooks/useLanguage";
import {useAuth} from "../../../context/AuthContext";

const STOCK = {
  in: { tone: "success", label: "In stock", icon: CircleCheck },
  low: { tone: "warning", label: "Low stock", icon: TriangleAlert },
  out: { tone: "danger", label: "Out of stock", icon: CircleX },
};

export default function ProductTable({ products, onEdit, onArchive, onRestore }) {
  const { t } = useLanguage();
  const { isAdmin } = useAuth();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr className="text-sm font-semibold text-muted">
            <th scope="col" className="px-4 py-3">{t("Product")}</th>
            <th scope="col" className="hidden px-4 py-3 md:table-cell">{t("Category")}</th>
            <th scope="col" className="px-4 py-3 text-right">{t("Price")}</th>
            <th scope="col" className="px-4 py-3 text-right">{t("On hand")}</th>
            <th scope="col" className="px-4 py-3">{t("Status")}</th>
            {isAdmin && <th scope="col" className="whitespace-nowrap px-4 py-3 text-right">{t("Actions")}</th>}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const stock = STOCK[getStockStatus(product)];

            return (
              <tr key={product.id} className="border-t border-border transition hover:bg-page">
                <td className={`px-4 py-3 ${product.isArchived ? "text-muted" : ""}`}>
                  <p className="font-semibold">{product.name}</p>
                  <p className="mt-0.5 text-xs tracking-wide text-muted">{product.sku}</p>
                </td>
                <td className="hidden px-4 py-3 text-sm text-muted md:table-cell">
                  {product.category?.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-right text-sm">{formatCurrency(product.price)}</td>
                <td className="px-4 py-3 text-right font-semibold">{product.quantity}</td>
                <td className="px-4 py-3">
                  {product.isArchived ? (
                    <Badge tone="info" icon={Archive} label={t("Archived")} />
                  ) : (
                    <Badge tone={stock.tone} icon={stock.icon} label={t(stock.label)} />
                  )}
                </td>
                {isAdmin && (<td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onEdit(product)}
                    aria-label={`${t("Edit")} ${product.name}`}
                    className="mr-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                  >
                    {t("Edit")}
                  </button>
                  {product.isArchived ? (
                    <button
                      type="button"
                      onClick={() => onRestore(product)}
                      aria-label={`${t("Restore")} ${product.name}`}
                      className="rounded-lg border border-primary px-3 py-1.5 text-sm font-semibold text-primary transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                    >
                      {t("Restore")}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onArchive(product)}
                      aria-label={`${t("Archive")} ${product.name}`}
                      className="rounded-lg border border-danger px-3 py-1.5 text-sm font-semibold text-danger transition hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger/20"
                    >
                      {t("Archive")}
                    </button>
                  )}
                </td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}