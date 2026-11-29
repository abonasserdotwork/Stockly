const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const formatCurrency = (value) => currency.format(Number(value) || 0);
export const formatCompactCurrency = (value) => compactCurrency.format(Number(value) || 0);
export const formatDateTime = (value) => dateTime.format(new Date(value));
// For "YYYY-MM-DD" strings from the reports API
export const formatShortDate = (iso) => shortDate.format(new Date(`${iso}T00:00:00Z`));