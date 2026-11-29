// All dates are UTC "YYYY-MM-DD" strings, the same days the server uses for reports.
const DAY = 86400000;

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const daysAgoISO = (n) => new Date(Date.now() - n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;