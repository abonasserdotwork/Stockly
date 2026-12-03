import Button from "../../ui/Button";
import Input from "../../ui/Input";
import { daysAgoISO, todayISO } from "../../../utils/dates";
import { useLanguage } from "../../../hooks/useLanguage";

const PRESETS = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
];

export default function ReportFilters({ from, to, error, onFromChange, onToChange, onPreset }) {
  const { t } = useLanguage();
  const today = todayISO();

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(2,minmax(0,12rem))_1fr] lg:items-end">
        <Input label="From" type="date" max={to || today} value={from} onChange={(e) => onFromChange(e.target.value)} />
        <Input label="To" type="date" max={today} value={to} onChange={(e) => onToChange(e.target.value)} />
        <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-1 lg:justify-end">
          {PRESETS.map(({ label, days }) => (
            <Button
              key={days}
              variant="outline"
              onClick={() => onPreset(daysAgoISO(days - 1), today)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-ink">
          {t(error)}
        </p>
      )}
    </div>
  );
}