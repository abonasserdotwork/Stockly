import { useEffect, useMemo, useState } from "react";
import { Plus, ReceiptText, Trash2 } from "lucide-react";
import { useSalesOrders } from "../../hooks/useSalesOrders";
import { useProducts } from "../../hooks/useProducts";
import { useDebounce } from "../../hooks/useDebounce";
import { getErrorMessage } from "../../utils/getErrorMessage";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import Toast from "../../components/ui/Toast";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { useLanguage } from "../../hooks/useLanguage";

const PAGE_SIZE = 10;
const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20";

const money = (value, locale = "en-EG") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(Number(value) || 0);

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const printReceipt = (order, t, locale) => {
  const printWindow = window.open("", "_blank", "width=760,height=900");
  if (!printWindow) return;

  const items = order.items.map((item) => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.sku)}</td>
      <td>${item.quantity}</td>
      <td>${escapeHtml(money(item.price, locale))}</td>
      <td>${escapeHtml(money(item.lineTotal, locale))}</td>
    </tr>
  `).join("");

  printWindow.document.write(`
    <!doctype html>
    <html lang="${locale === "ar-EG" ? "ar" : "en"}" dir="${locale === "ar-EG" ? "rtl" : "ltr"}">
      <head>
        <title>${escapeHtml(t("Receipt {{invoice}}", { invoice: order.invoiceNumber }))}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; padding: 32px; color: #1f2a24; font-family: Arial, sans-serif; }
          body[dir="rtl"] { font-family: Arial, "Noto Sans Arabic", sans-serif; }
          .receipt { max-width: 680px; margin: 0 auto; }
          .header { display: flex; align-items: flex-start; justify-content: space-between; border-bottom: 2px solid #3f7d5c; padding-bottom: 18px; }
          h1 { margin: 0 0 4px; font-size: 28px; color: #1f3d2e; }
          .muted { color: #5f6f65; }
          .invoice { text-align: right; }
          .details { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 24px 0; }
          table { width: 100%; border-collapse: collapse; }
          th { background: #f6f8f4; text-align: left; }
          th, td { border-bottom: 1px solid #dde5da; padding: 10px 8px; font-size: 13px; }
          th:last-child, td:last-child { text-align: right; }
          .totals { width: 280px; margin-left: auto; margin-top: 18px; }
          .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
          .total { border-top: 2px solid #3f7d5c; margin-top: 6px; padding-top: 10px !important; font-size: 18px; font-weight: bold; }
          .footer { margin-top: 32px; text-align: center; color: #5f6f65; font-size: 12px; }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <main class="receipt">
          <div class="header">
            <div>
              <h1>Stockly</h1>
              <div class="muted">${escapeHtml(t("Inventory & Sales"))}</div>
            </div>
            <div class="invoice">
              <strong>${escapeHtml(order.invoiceNumber)}</strong>
              <div class="muted">${escapeHtml(new Date(order.createdAt).toLocaleString(locale))}</div>
            </div>
          </div>
          <div class="details">
            <div><strong>${escapeHtml(t("Customer"))}</strong><br>${escapeHtml(order.customerName || t("Walk-in customer"))}<br>${escapeHtml(order.customerPhone || "")}</div>
            <div><strong>${escapeHtml(t("Payment"))}</strong><br>${escapeHtml(t(order.paymentMethod || "cash"))}<br>${escapeHtml(t(order.status === "completed" ? "Completed" : "Cancelled"))}</div>
          </div>
          <table>
            <thead><tr><th>${escapeHtml(t("Product"))}</th><th>${escapeHtml(t("SKU"))}</th><th>${escapeHtml(t("Qty"))}</th><th>${escapeHtml(t("Price"))}</th><th>${escapeHtml(t("Amount"))}</th></tr></thead>
            <tbody>${items}</tbody>
          </table>
          <div class="totals">
            <div><span>${escapeHtml(t("Subtotal"))}</span><strong>${escapeHtml(money(order.subtotal, locale))}</strong></div>
            <div><span>${escapeHtml(t("Discount"))}</span><strong>-${escapeHtml(money(order.discount, locale))}</strong></div>
            <div class="total"><span>${escapeHtml(t("Total"))}</span><strong>${escapeHtml(money(order.total, locale))}</strong></div>
            ${order.paymentMethod === "cash" ? `<div><span>${escapeHtml(t("Paid"))}</span><strong>${escapeHtml(money(order.paidAmount, locale))}</strong></div><div><span>${escapeHtml(t("Change"))}</span><strong>${escapeHtml(money(order.changeAmount, locale))}</strong></div>` : ""}
          </div>
          <div class="footer">${escapeHtml(t("Thank you for your purchase"))}</div>
        </main>
        <script>
          window.onload = () => {
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

function CreateSaleModal({ products, onClose, onCreate }) {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-EG";
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discount, setDiscount] = useState("0");
  const [paidAmount, setPaidAmount] = useState("");
  const [items, setItems] = useState([{ productId: "", quantity: 1 }]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const availableProducts = products.filter((product) => product.quantity > 0);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => {
      const product = availableProducts.find((candidate) => candidate.id === item.productId);
      return sum + (product ? Number(product.price) * Number(item.quantity || 0) : 0);
    }, 0),
    [items, availableProducts],
  );
  const parsedDiscount = Number(discount) || 0;
  const total = Math.max(subtotal - parsedDiscount, 0);
  const change = paymentMethod === "cash" ? Math.max((Number(paidAmount) || 0) - total, 0) : 0;

  const updateItem = (index, field, value) => {
    setItems((current) =>
      current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
    );
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (items.some((item) => !item.productId)) {
      setError("Choose a product for every row.");
      return;
    }
    if (items.some((item) => !Number.isSafeInteger(Number(item.quantity)) || Number(item.quantity) < 1)) {
      setError("Enter a whole quantity greater than zero.");
      return;
    }
    if (new Set(items.map((item) => item.productId)).size !== items.length) {
      setError("Each product can only be added once.");
      return;
    }
    if (items.some((item) => {
      const product = availableProducts.find((candidate) => candidate.id === item.productId);
      return !product || Number(item.quantity) > product.quantity;
    })) {
      setError("One of the quantities exceeds the available stock.");
      return;
    }
    if (parsedDiscount < 0 || parsedDiscount > subtotal) {
      setError("Discount must be between zero and the subtotal.");
      return;
    }
    if (paymentMethod === "cash" && (Number(paidAmount) || 0) < total) {
      setError("Paid amount must be at least {{amount}}.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      await onCreate({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        paymentMethod,
        discount: parsedDiscount,
        paidAmount: paymentMethod === "cash" ? Number(paidAmount) : total,
        items: items.map((item) => ({ productId: item.productId, quantity: Number(item.quantity) })),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal title="Create sales order" size="lg" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-1.5 block text-sm font-semibold">{t("Customer name")}</span>
            <input placeholder={t("e.g. Omar Hassan")} className={inputClass} value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-semibold">{t("Customer phone")}</span>
            <input placeholder={t("e.g. +20 100 123 4567")} className={inputClass} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} />
          </label>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold">{t("Products")}</h3>
            <Button
              type="button"
              variant="outline"
              onClick={() => setItems((current) => [...current, { productId: "", quantity: 1 }])}
            >
              <Plus size={16} /> {t("Add item")}
            </Button>
          </div>

          <div className="space-y-2">
            {items.map((item, index) => {
              const product = availableProducts.find((candidate) => candidate.id === item.productId);
              return (
                <div key={index} className="grid grid-cols-[minmax(0,1fr)_92px_40px] gap-2">
                  <select
                    aria-label={t("Product {{number}}", { number: index + 1 })}
                    className={inputClass}
                    value={item.productId}
                    onChange={(event) => updateItem(index, "productId", event.target.value)}
                  >
                    <option value="">{t("Choose a product")}</option>
                    {availableProducts.map((candidate) => (
                      <option key={candidate.id} value={candidate.id}>
                        {candidate.name} - {money(candidate.price, locale)} ({candidate.quantity} {t("available")})
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label={t("Quantity {{number}}", { number: index + 1 })}
                    type="number"
                    min="1"
                    step="1"
                    placeholder={t("Qty")}
                    className={inputClass}
                    value={item.quantity}
                    onChange={(event) => updateItem(index, "quantity", event.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={t("Remove item {{number}}", { number: index + 1 })}
                    disabled={items.length === 1}
                    onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                    className="flex h-11 items-center justify-center rounded-lg border border-border text-danger transition hover:bg-danger-soft disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                  {product && (
                    <span className="col-span-3 text-right text-xs text-muted">
                      {t("Line total: {{amount}}", { amount: money(Number(product.price) * Number(item.quantity || 0), locale) })}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label>
            <span className="mb-1.5 block text-sm font-semibold">{t("Payment method")}</span>
            <select className={inputClass} value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
              <option value="cash">{t("Cash")}</option>
              <option value="card">{t("Card")}</option>
              <option value="bank_transfer">{t("Bank transfer")}</option>
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-semibold">{t("Discount")}</span>
            <input type="number" min="0" step="0.01" placeholder="0.00" className={inputClass} value={discount} onChange={(event) => setDiscount(event.target.value)} />
          </label>
          {paymentMethod === "cash" ? (
            <label>
              <span className="mb-1.5 block text-sm font-semibold">{t("Paid amount")}</span>
              <input type="number" min="0" step="0.01" placeholder="0.00" className={inputClass} value={paidAmount} onChange={(event) => setPaidAmount(event.target.value)} />
            </label>
          ) : (
            <div className="flex h-full items-end pb-3 text-sm text-muted">{t("Paid: {{amount}}", { amount: money(total, locale) })}</div>
          )}
        </div>

        <div className="mt-5 rounded-lg bg-page p-4">
          <div className="flex justify-between text-sm"><span>{t("Subtotal")}</span><strong>{money(subtotal, locale)}</strong></div>
          <div className="mt-1 flex justify-between text-sm"><span>{t("Discount")}</span><strong>-{money(parsedDiscount, locale)}</strong></div>
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-base"><span className="font-bold">{t("Total")}</span><strong>{money(total, locale)}</strong></div>
          {paymentMethod === "cash" && <div className="mt-1 flex justify-between text-sm text-muted"><span>{t("Change")}</span><strong>{money(change, locale)}</strong></div>}
        </div>

        {error && <p className="mt-3 text-sm text-danger" role="alert">{t(error, { amount: money(total, locale) })}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isSaving || availableProducts.length === 0}>
            {isSaving ? "Creating..." : "Complete sale"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function SalesOrders() {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-EG";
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
                        onClick={() => printReceipt(order, t, locale)}
                        className="mr-1 rounded-lg border border-primary px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/10"
                      >
                        {t("Print")}
                      </button>
                      {order.status === "completed" && (
                        <button
                          type="button"
                          onClick={() => setCancelling(order)}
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
        <Modal title="Cancel sales order" onClose={() => setCancelling(null)}>
          <p className="text-sm leading-6">
            {t("Cancel {{invoice}}? The sold quantities will be returned to inventory.", { invoice: cancelling.invoiceNumber })}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCancelling(null)}>Keep sale</Button>
            <button type="button" onClick={handleCancel} className="h-11 rounded-md border border-danger bg-danger px-4 text-sm font-semibold text-surface">
              {t("Cancel sale")}
            </button>
          </div>
        </Modal>
      )}
      <Toast message={message} />
    </section>
  );
}
