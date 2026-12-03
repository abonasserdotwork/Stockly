export const formatCurrency = (value, locale = "en-US") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(Number(value) || 0);
export const formatCompactCurrency = (value, locale = "en-US") =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);
export const formatDateTime = (value, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
// For "YYYY-MM-DD" strings from the reports API
export const formatShortDate = (iso, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));