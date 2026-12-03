import { lazy, Suspense, useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { useSalesReport } from "../../hooks/useSalesReport";
import { daysAgoISO, daysBetween, todayISO } from "../../utils/dates";

import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import ReportFilters from "../../components/sections/reports/ReportFilters";
import ReportSummary from "../../components/sections/reports/ReportSummary";
import SalesTable from "../../components/sections/reports/SalesTable";
import { useLanguage } from "../../hooks/useLanguage";

// recharts is big, so the two charts load only when this page opens (same as Overview)
const SalesTrendChart = lazy(() => import("../../components/sections/reports/SalesTrendChart"));
const TopProducts = lazy(() => import("../../components/sections/reports/TopProducts"));

const PAGE_SIZE = 10;
const MAX_DAYS = 366; // same limit as the server

function getRangeError(from, to) {
  if (!from || !to) return "Choose both a start and an end date.";
  if (from > to) return "The start date must be on or before the end date.";
  if (daysBetween(from, to) > MAX_DAYS) return `Choose a range of ${MAX_DAYS} days or less.`;
  return "";
}

export default function Reports() {
  const { t } = useLanguage();
  const [from, setFrom] = useState(() => daysAgoISO(29));
  const [to, setTo] = useState(todayISO);
  const [page, setPage] = useState(1);

  const rangeError = getRangeError(from, to);
  const params = rangeError ? null : { from, to, page, limit: PAGE_SIZE };
  const { report, isLoading, error, refresh } = useSalesReport(params);

  // Any date change goes back to page 1
  const changeFrom = (value) => { setFrom(value); setPage(1); };
  const changeTo = (value) => { setTo(value); setPage(1); };
  const applyPreset = (start, end) => { setFrom(start); setTo(end); setPage(1); };

  const firstLoad = !report && isLoading;
  const noSales = report && report.summary.salesCount === 0 && report.summary.cancelledCount === 0;

  return (
    <section className="w-full space-y-6 p-4 text-ink sm:p-6">
      <header>
        <h1 className="mb-1 text-2xl font-bold">{t("Reports")}</h1>
        <p className="text-sm text-muted">{t("Sales performance for the dates you choose.")}</p>
      </header>

      <ReportFilters
        from={from}
        to={to}
        error={rangeError}
        onFromChange={changeFrom}
        onToChange={changeTo}
        onPreset={applyPreset}
      />

      {error ? (
        <ErrorState title={t("Unable to load the report")} message={error} onRetry={refresh} />
      ) : firstLoad ? (
        <div className="space-y-6" aria-busy="true" aria-label={t("Loading report")}>
          <ReportSummary summary={null} />
          <div className="skeleton h-64 w-full" />
        </div>
      ) : report ? (
        noSales ? (
          <EmptyState
            icon={ChartNoAxesCombined}
            title={t("No sales in this period")}
            message={t("Try a wider date range. Sales appear here as soon as they are recorded.")}
          />
        ) : (
          <div className={`space-y-6 ${isLoading ? "opacity-60 transition" : ""}`} aria-busy={isLoading}>
            <ReportSummary summary={report.summary} />
            <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <Suspense fallback={<div className="skeleton h-72 w-full" aria-label={t("Loading sales chart")} />}>
                <SalesTrendChart series={report.series} />
              </Suspense>
              <Suspense fallback={<div className="skeleton h-72 w-full" aria-label={t("Loading top products")} />}>
                <TopProducts products={report.topProducts} />
              </Suspense>
            </div>
            <SalesTable
              sales={report.sales}
              pagination={report.pagination}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          </div>
        )
      ) : null}
    </section>
  );
}