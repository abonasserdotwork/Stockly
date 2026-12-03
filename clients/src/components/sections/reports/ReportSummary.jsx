import { DollarSign, ReceiptText, Boxes, TrendingUp } from "lucide-react";
import StatCard from "../../ui/StatCard";
import { formatCurrency } from "../../../utils/formatters";
import { useLanguage } from "../../../hooks/useLanguage";

// summary = null shows loading skeletons
export default function ReportSummary({ summary }) {
  const { t, language } = useLanguage();
  const locale = language === "ar" ? "ar-EG" : "en-US";

  if (!summary) {
    return (
      <section aria-label={t("Report summary")} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCard key={i} loading />
        ))}
      </section>
    );
  }

  const { revenue, salesCount, cancelledCount, unitsSold, averageSale } = summary;

  return (
    <section aria-label={t("Report summary")} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Revenue" value={formatCurrency(revenue, locale)} detail="Completed sales only" icon={DollarSign} tone="primary" />
      <StatCard
        label="Completed sales"
        value={salesCount.toLocaleString(locale)}
        detail={t("Cancelled sales: {{number}}", { number: cancelledCount.toLocaleString(locale) })}
        icon={ReceiptText}
        tone="info"
      />
      <StatCard label="Units sold" value={unitsSold.toLocaleString(locale)} detail="Across completed sales" icon={Boxes} tone="primary" />
      <StatCard label="Average sale" value={formatCurrency(averageSale, locale)} detail="Revenue per completed sale" icon={TrendingUp} tone="info" />
    </section>
  );
}