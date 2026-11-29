import { DollarSign, ReceiptText, Boxes, TrendingUp } from "lucide-react";
import StatCard from "../../ui/StatCard";
import { formatCurrency } from "../../../utils/formatters";

// summary = null shows loading skeletons
export default function ReportSummary({ summary }) {
  if (!summary) {
    return (
      <section aria-label="Report summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCard key={i} loading />
        ))}
      </section>
    );
  }

  const { revenue, salesCount, cancelledCount, unitsSold, averageSale } = summary;

  return (
    <section aria-label="Report summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Revenue" value={formatCurrency(revenue)} detail="Completed sales only" icon={DollarSign} tone="primary" />
      <StatCard
        label="Completed sales"
        value={salesCount.toLocaleString()}
        detail={`${cancelledCount} cancelled`}
        icon={ReceiptText}
        tone="info"
      />
      <StatCard label="Units sold" value={unitsSold.toLocaleString()} detail="Across completed sales" icon={Boxes} tone="primary" />
      <StatCard label="Average sale" value={formatCurrency(averageSale)} detail="Revenue per completed sale" icon={TrendingUp} tone="info" />
    </section>
  );
}