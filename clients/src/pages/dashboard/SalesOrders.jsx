import { useEffect, useState } from "react";
import { ReceiptText } from "lucide-react";
import { useSalesOrders } from "../../hooks/useSalesOrders";
import { useProducts } from "../../hooks/useProducts";
import { useDebounce } from "../../hooks/useDebounce";
import { getErrorMessage } from "../../utils/getErrorMessage";
import Button from "../../components/ui/Button";
import Toast from "../../components/ui/Toast";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { useLanguage } from "../../hooks/useLanguage";
import { useAuth } from "../../context/AuthContext";
import CreateSaleModal from "../../components/sections/sales-orders/CreateSaleModal";
import CancelSaleModal from "../../components/sections/sales-orders/CancelSaleModal";
import SalesOrdersTable from "../../components/sections/sales-orders/SalesOrdersTable";
import { printReceipt } from "../../components/sections/sales-orders/salesOrderUtils";

const PAGE_SIZE = 10;
const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20";

export default function SalesOrders() {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-EG";
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [cancelling, setCancelling] = useState(null);
  const [message, setMessage] = useState("");
  const debouncedSearch = useDebounce(search);

  const { orders, pagination, isLoading, error, refresh, createOrder, cancelOrder } =
    useSalesOrders({
      search: debouncedSearch.trim() || undefined,
      status: status === "all" ? undefined : status,
      page,
      limit: PAGE_SIZE,
    });
  const { products } = useProducts({ status: "active", limit: 100 });

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const handleCreate = async (payload) => {
    await createOrder(payload);
    setMessage("Sale completed");
    setCreating(false);
  };

  const handleCancel = async () => {
    if (!cancelling?.id) return;
    try {
      await cancelOrder(cancelling.id);
      setMessage("Sale order cancelled");
    } catch (err) {
      setMessage(getErrorMessage(err));
    } finally {
      setCancelling(null);
    }
  };

  return (
    <section className="w-full p-4 text-ink sm:p-6">
      <header className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="mb-1 text-2xl font-bold">{t("Sales Orders")}</h1>
          <p className="text-sm text-muted">{t("Create sales and track completed or cancelled orders.")}</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <ReceiptText size={17} /> {t("Create sale")}
        </Button>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <input
            type="search"
            aria-label={t("Search sales orders")}
            placeholder={t("Search invoice or customer")}
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            className={`${inputClass} sm:max-w-xs`}
          />
          <select
            aria-label={t("Filter sales status")}
            value={status}
            onChange={(event) => { setStatus(event.target.value); setPage(1); }}
            className={`${inputClass} sm:w-44`}
          >
            <option value="all">{t("All statuses")}</option>
            <option value="completed">{t("Completed")}</option>
            <option value="cancelled">{t("Cancelled")}</option>
          </select>
          <span className="text-sm text-muted sm:ml-auto">{t("Orders: {{number}}", { number: pagination.total })}</span>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-4" aria-busy="true">
            {Array.from({ length: 5 }).map((_, index) => <div key={index} className="skeleton h-12 w-full" />)}
          </div>
        ) : error ? (
          <div className="p-4"><ErrorState message={error} onRetry={refresh} /></div>
        ) : orders.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={ReceiptText}
              title={t("No sales orders yet")}
              message={t("Create your first sales order to update inventory automatically.")}
              action={<Button onClick={() => setCreating(true)}>{t("Create sale")}</Button>}
            />
          </div>
        ) : (
          <SalesOrdersTable
            orders={orders}
            locale={locale}
            isAdmin={isAdmin}
            onPrint={(order) => printReceipt(order, t, locale)}
            onCancel={setCancelling}
          />
        )}

        {!error && !isLoading && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        )}
      </div>

      {creating && (
        <CreateSaleModal
          products={products}
          onClose={() => setCreating(false)}
          onCreate={handleCreate}
        />
      )}

      {cancelling && (
        <CancelSaleModal
          order={cancelling}
          onClose={() => setCancelling(null)}
          onConfirm={handleCancel}
        />
      )}
      <Toast message={message} />
    </section>
  );
}
