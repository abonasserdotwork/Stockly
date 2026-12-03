import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Boxes, CircleDollarSign, ShoppingBag } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Panel from "../../components/ui/Panel";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import { dashboardService } from "../../services/dashboardService";
import { useLanguage } from "../../hooks/useLanguage";

const SalesChart = lazy(() =>
  import("../../components/sections/dashboard/DashboardCharts").then((module) => ({
    default: module.SalesChart,
  })),
);
const StockCategoryChart = lazy(() =>
  import("../../components/sections/dashboard/DashboardCharts").then((module) => ({
    default: module.StockCategoryChart,
  })),
);
const LowStockChart = lazy(() =>
  import("../../components/sections/dashboard/DashboardCharts").then((module) => ({
    default: module.LowStockChart,
  })),
);

const tableHeaderCellClass =
  "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted";
const tableCellClass = "px-4 py-3 text-sm text-ink";

const money = (value, locale) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(Number(value) || 0);

function Overview() {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-EG";
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await dashboardService.getOverview();
      setOverview(result);
    } catch (requestError) {
      console.error("Failed to load dashboard overview:", requestError);
      setError("Couldn't load dashboard data. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadOverview, 0);
    return () => window.clearTimeout(timer);
  }, [loadOverview]);

  const stats = overview
    ? [
      {
        label: t("Total products"),
        value: overview.summary.totalProducts.toLocaleString(locale),
        detail: t("Across {{number}} categories", { number: overview.summary.categoryCount.toLocaleString(locale) }),
        tone: "primary",
        icon: Boxes,
      },
      {
        label: t("Inventory value"),
        value: money(overview.summary.inventoryValue, locale),
        detail: t("At cost, all active products"),
        tone: "info",
        icon: CircleDollarSign,
      },
      {
        label: t("Low-stock items"),
        value: overview.summary.lowStockCount.toLocaleString(locale),
        detail: "At or below reorder level",
        tone: "warning",
        icon: AlertTriangle,
      },
      {
        label: t("Sales, last 30 days"),
        value: money(overview.summary.salesLast30Days, locale),
        detail: t("{{number}} completed sales", { number: overview.summary.completedSalesLast30Days.toLocaleString(locale) }),
        tone: "primary",
        icon: ShoppingBag,
      },
    ]
    : [];

  if (error) {
    return (
      <main className="space-y-6 p-4 sm:p-6">
        <header>
          <h1 className="text-2xl font-semibold text-ink">{t("Overview")}</h1>
          <p className="mt-2 text-sm text-muted">{t("Stock health and sales at a glance.")}</p>
        </header>
        <div role="alert" className="rounded-xl border border-danger/30 bg-danger-soft p-5">
          <p className="text-sm text-ink">{t(error)}</p>
          <Button className="mt-3" variant="outline" onClick={loadOverview}>{t("Try again")}</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink">{t("Overview")}</h1>
        <p className="mt-2 text-sm text-muted">
          {t("Live stock health and sales at a glance.")}
        </p>
      </header>

      <section
        aria-label={t("Inventory and sales summary")}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {isLoading
          ? ["Total products", "Inventory value", "Low-stock items", "Sales, last 30 days"].map((label) => (
            <StatCard key={label} label={t(label)} loading />
          ))
          : stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </section>

      <section aria-label={t("Sales and stock charts")} className="grid gap-6 xl:grid-cols-2">
        <Panel
          title={t("Sales over time")}
          empty={!isLoading && overview.salesTrend.every((item) => item.total === 0)}
          emptyMessage={t("Completed sales will appear here as orders are recorded.")}
        >
          {isLoading ? (
            <div className="skeleton h-56 w-full" aria-label={t("Loading sales chart")} />
          ) : (
            <Suspense fallback={<div className="skeleton h-56 w-full" aria-label={t("Loading sales chart")} />}>
              <SalesChart trend={overview.salesTrend} />
            </Suspense>
          )}
        </Panel>

        <Panel
          title={t("Stock by category")}
          empty={!isLoading && overview.stockByCategory.length === 0}
          emptyMessage={t("Stock levels will appear here when products are added.")}
        >
          {isLoading ? (
            <div className="space-y-5" aria-label={t("Loading stock categories")}>
              {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-8 w-full" />)}
            </div>
          ) : (
            <Suspense fallback={<div className="skeleton h-56 w-full" aria-label={t("Loading stock chart")} />}>
              <StockCategoryChart categories={overview.stockByCategory} />
            </Suspense>
          )}
        </Panel>
      </section>

      <section aria-label={t("Inventory and sales details")} className="grid gap-6 xl:grid-cols-2">
        <Panel
          title={t("Low-stock items")}
          empty={!isLoading && overview.lowStockItems.length === 0}
          emptyMessage={t("There are no low-stock products to show.")}
          action={<Link className="shrink-0 text-sm font-medium text-primary hover:underline" to="/dashboard/inventory">{t("View inventory")}</Link>}
        >
          {isLoading ? (
            <div className="space-y-3" aria-label={t("Loading low-stock products")}>
              {Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton h-10 w-full" />)}
            </div>
          ) : (
            <Suspense fallback={<div className="skeleton h-56 w-full" aria-label={t("Loading low-stock chart")} />}>
              <LowStockChart items={overview.lowStockItems} />
            </Suspense>
          )}
        </Panel>

        <Panel
          title={t("Recent sales")}
          empty={!isLoading && overview.recentSales.length === 0}
          emptyMessage={t("Completed and cancelled sales will appear here.")}
          action={<Link className="shrink-0 text-sm font-medium text-primary hover:underline" to="/dashboard/sales">{t("View all sales")}</Link>}
        >
          {isLoading ? (
            <div className="space-y-3" aria-label={t("Loading recent sales")}>
              {Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton h-10 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] border-collapse text-left">
                <thead className="border-b border-border">
                  <tr>
                    <th className={tableHeaderCellClass} scope="col">{t("Invoice")}</th>
                    <th className={tableHeaderCellClass} scope="col">{t("Total")}</th>
                    <th className={tableHeaderCellClass} scope="col">{t("Status")}</th>
                    <th className={tableHeaderCellClass} scope="col">{t("Date")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {overview.recentSales.map((sale) => (
                    <tr key={sale._id}>
                      <td className={tableCellClass}>{sale.invoiceNumber}</td>
                      <td className={tableCellClass}>{money(sale.total, locale)}</td>
                      <td className={tableCellClass}>
                        <Badge tone={sale.status === "cancelled" ? "danger" : "success"}>
                          {sale.status === "cancelled" ? t("Cancelled") : t("Completed")}
                        </Badge>
                      </td>
                      <td className={tableCellClass}>
                        {new Date(sale.createdAt).toLocaleDateString(locale, { month: "short", day: "numeric" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </section>
    </main>
  );
}

export default Overview;
