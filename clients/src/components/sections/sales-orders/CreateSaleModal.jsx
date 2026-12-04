import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { getErrorMessage } from "../../../utils/getErrorMessage";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import { useLanguage } from "../../../hooks/useLanguage";
import { money } from "./salesOrderUtils";

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20";

export default function CreateSaleModal({ products, onClose, onCreate }) {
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
