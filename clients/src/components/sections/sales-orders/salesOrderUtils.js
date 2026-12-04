const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

export const money = (value, locale = "en-EG") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(Number(value) || 0);

export const printReceipt = (order, t, locale) => {
  const printWindow = window.open("", "_blank", "width=760,height=900");
  if (!printWindow) return;

  const items = order.items.map((item) => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.sku)}</td>
      <td>${escapeHtml(item.quantity)}</td>
      <td>${escapeHtml(money(item.price, locale))}</td>
      <td>${escapeHtml(money(item.lineTotal, locale))}</td>
    </tr>
  `).join("");

  const language = locale === "ar-EG" ? "ar" : "en";
  const direction = language === "ar" ? "rtl" : "ltr";

  printWindow.document.open("text/html", "replace");
  printWindow.document.write(`
    <!doctype html>
    <html lang="${language}" dir="${direction}">
    <head>
      <title>${escapeHtml(t("Receipt {{invoice}}", { invoice: order.invoiceNumber }))}</title>
      <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 32px; color: #1f2a24; font-family: Arial, sans-serif; }
        html[dir="rtl"] body { font-family: Arial, "Noto Sans Arabic", sans-serif; }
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
    </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.setTimeout(() => printWindow.print(), 100);
};
