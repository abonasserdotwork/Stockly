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

const PAGE_SIZE = 10;
const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20";

const money = (value) =>
  new Intl.NumberFormat("en-EG", { style: "currency", currency: "EGP" }).format(Number(value) || 0);

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const printReceipt = (order) => {
  const printWindow = window.open("", "_blank", "width=760,height=900");
  if (!printWindow) return;

  const items = order.items.map((item) => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.sku)}</td>
      <td>${item.quantity}</td>
      <td>${escapeHtml(money(item.price))}</td>
      <td>${escapeHtml(money(item.lineTotal))}</td>
    </tr>
  `).join("");

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${escapeHtml(order.invoiceNumber)} Receipt</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; padding: 32px; color: #1f2a24; font-family: Arial, sans-serif; }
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
              <div class="muted">Inventory &amp; Sales</div>
            </div>
            <div class="invoice">
              <strong>${escapeHtml(order.invoiceNumber)}</strong>
              <div class="muted">${escapeHtml(new Date(order.createdAt).toLocaleString())}</div>
            </div>
          </div>
          <div class="details">
            <div><strong>Customer</strong><br>${escapeHtml(order.customerName || "Walk-in customer")}<br>${escapeHtml(order.customerPhone || "")}</div>
            <div><strong>Payment</strong><br>${escapeHtml(String(order.paymentMethod || "cash").replaceAll("_", " "))}<br>${escapeHtml(order.status)}</div>
          </div>
          <table>
            <thead><tr><th>Product</th><th>SKU</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
            <tbody>${items}</tbody>
          </table>
          <div class="totals">
            <div><span>Subtotal</span><strong>${escapeHtml(money(order.subtotal))}</strong></div>
            <div><span>Discount</span><strong>-${escapeHtml(money(order.discount))}</strong></div>
            <div class="total"><span>Total</span><strong>${escapeHtml(money(order.total))}</strong></div>
            ${order.paymentMethod === "cash" ? `<div><span>Paid</span><strong>${escapeHtml(money(order.paidAmount))}</strong></div><div><span>Change</span><strong>${escapeHtml(money(order.changeAmount))}</strong></div>` : ""}
          </div>
          <div class="footer">Thank you for your purchase</div>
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
      setError(`Paid amount must be at least ${money(total)}.`);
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
            <span className="mb-1.5 block text-sm font-semibold">Customer name</span>
            <input placeholder="e.g. Omar Hassan" className={inputClass} value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-semibold">Customer phone</span>
            <input placeholder="e.g. +20 100 123 4567" className={inputClass} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} />
          </label>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold">Products</h3>
            <Button
              type="button"
              variant="outline"
              onClick={() => setItems((current) => [...current, { productId: "", quantity: 1 }])}
            >
              <Plus size={16} /> Add item
            </Button>
          </div>

          <div className="space-y-2">
            {items.map((item, index) => {
              const product = availableProducts.find((candidate) => candidate.id === item.productId);
              return (
                <div key={index} className="grid grid-cols-[minmax(0,1fr)_92px_40px] gap-2">
                  <select
                    aria-label={`Product ${index + 1}`}
                    className={inputClass}
                    value={item.productId}
                    onChange={(event) => updateItem(index, "productId", event.target.value)}
                  >
                    <option value="">Choose a product</option>
                    {availableProducts.map((candidate) => (
                      <option key={candidate.id} value={candidate.id}>
                        {candidate.name} - {money(candidate.price)} ({candidate.quantity} available)
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label={`Quantity ${index + 1}`}
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Qty"
                    className={inputClass}
                    value={item.quantity}
                    onChange={(event) => updateItem(index, "quantity", event.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={`Remove item ${index + 1}`}
                    disabled={items.length === 1}
                    onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                    className="flex h-11 items-center justify-center rounded-lg border border-border text-danger transition hover:bg-danger-soft disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                  {product && (
                    <span className="col-span-3 text-right text-xs text-muted">
                      Line total: {money(Number(product.price) * Number(item.quantity || 0))}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label>
            <span className="mb-1.5 block text-sm font-semibold">Payment method</span>
            <select className={inputClass} value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank transfer</option>
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-semibold">Discount</span>
            <input type="number" min="0" step="0.01" placeholder="0.00" className={inputClass} value={discount} onChange={(event) => setDiscount(event.target.value)} />
          </label>
          {paymentMethod === "cash" ? (
            <label>
              <span className="mb-1.5 block text-sm font-semibold">Paid amount</span>
              <input type="number" min="0" step="0.01" placeholder="0.00" className={inputClass} value={paidAmount} onChange={(event) => setPaidAmount(event.target.value)} />
            </label>
          ) : (
            <div className="flex h-full items-end pb-3 text-sm text-muted">Paid: {money(total)}</div>
          )}
        </div>

        <div className="mt-5 rounded-lg bg-page p-4">
          <div className="flex justify-between text-sm"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
          <div className="mt-1 flex justify-between text-sm"><span>Discount</span><strong>-{money(parsedDiscount)}</strong></div>
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-base"><span className="font-bold">Total</span><strong>{money(total)}</strong></div>
          {paymentMethod === "cash" && <div className="mt-1 flex justify-between text-sm text-muted"><span>Change</span><strong>{money(change)}</strong></div>}
        </div>

        {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}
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
          <h1 className="mb-1 text-2xl font-bold">Sales Orders</h1>
          <p className="text-sm text-muted">Create sales and track completed or cancelled orders.</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <ReceiptText size={17} /> Create sale
        </Button>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <input
            type="search"
            aria-label="Search sales orders"
            placeholder="Search invoice or customer"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            className={`${inputClass} sm:max-w-xs`}
          />
          <select
            aria-label="Filter sales status"
            value={status}
            onChange={(event) => { setStatus(event.target.value); setPage(1); }}
            className={`${inputClass} sm:w-44`}
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <span className="text-sm text-muted sm:ml-auto">{pagination.total} orders</span>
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
              title="No sales orders yet"
              message="Create your first sales order to update inventory automatically."
              action={<Button onClick={() => setCreating(true)}>Create sale</Button>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="text-sm font-semibold text-muted">
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="hidden px-4 py-3 md:table-cell">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-border transition hover:bg-page">
                    <td className="px-4 py-3 font-semibold">{order.invoiceNumber}</td>
                    <td className="px-4 py-3">
                      <p>{order.customerName || "Walk-in customer"}</p>
                      {order.customerPhone && <p className="text-xs text-muted">{order.customerPhone}</p>}
                    </td>
                    <td className="hidden px-4 py-3 text-sm text-muted md:table-cell">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td className="px-4 py-3 font-semibold">{money(order.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${order.status === "completed" ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
                        {order.status === "completed" ? "Completed" : "Cancelled"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => printReceipt(order)}
                        className="mr-1 rounded-lg border border-primary px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/10"
                      >
                        Print
                      </button>
                      {order.status === "completed" && (
                        <button
                          type="button"
                          onClick={() => setCancelling(order)}
                          className="rounded-lg border border-danger px-3 py-1.5 text-sm font-semibold text-danger hover:bg-danger-soft"
                        >
                          Cancel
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
            Cancel {cancelling.invoiceNumber}? The sold quantities will be returned to inventory.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCancelling(null)}>Keep sale</Button>
            <button type="button" onClick={handleCancel} className="h-11 rounded-md border border-danger bg-danger px-4 text-sm font-semibold text-surface">
              Cancel sale
            </button>
          </div>
        </Modal>
      )}
      <Toast message={message} />
    </section>
  );
}
