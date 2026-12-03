import { motion, useReducedMotion } from "motion/react";
import { Check, CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import Badge from "../../ui/Badge";
import { useLanguage } from "../../../hooks/useLanguage";

const rows = [
  { name: "Oat Milk 1L", sku: "BEV-014", qty: 48, pct: 80, bar: "bg-success", tone: "success", icon: CircleCheck, label: "In stock" },
  { name: "Olive Oil 500ml", sku: "OIL-002", qty: 6, pct: 14, bar: "bg-warning", tone: "warning", icon: TriangleAlert, label: "Low stock" },
  { name: "Green Tea Box", sku: "TEA-010", qty: 0, pct: 0, bar: "bg-danger", tone: "danger", icon: CircleX, label: "Out of stock" },
  { name: "Brown Rice 5kg", sku: "GRN-021", qty: 120, pct: 100, bar: "bg-success", tone: "success", icon: CircleCheck, label: "In stock" },
];

const bullets = [
  "Low-stock warnings based on each product’s reorder level",
  "A full history of every stock movement",
  "Sales are blocked when there isn’t enough stock",
  "Cancelling a sale puts the units back",
];

export default function StockShowcaseSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
      <div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("See what needs attention before your customers do")}
        </h2>
        <p className="mt-3 max-w-md text-muted sm:text-lg">
          {t("Green, amber and red always mean the same thing, and every status has a label too.")}
        </p>
        <ul className="mt-6 space-y-3">
          {bullets.map((text) => (
            <li key={text} className="flex items-start gap-3 text-sm text-ink sm:text-base">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-soft">
                <Check size={13} className="text-success" aria-hidden="true" />
              </span>
              {t(text)}
            </li>
          ))}
        </ul>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface/90 shadow-pop backdrop-blur-sm">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-base font-semibold text-ink">{t("Stock levels")}</h3>
          <p className="text-xs text-muted">{t("Sample data")}</p>
        </div>
        <ul className="divide-y divide-border">
          {rows.map((row, index) => (
            <li key={row.sku} className="px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{t(row.name)}</p>
                  <p className="text-xs tracking-wide text-muted">
                    {row.sku} · {t("{{quantity}} on hand", { quantity: row.qty })}
                  </p>
                </div>
                <Badge tone={row.tone} icon={row.icon} label={row.label} className="shrink-0" />
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-page" aria-hidden="true">
                <motion.div
                  className={`h-full rounded-full ${row.bar}`}
                  initial={reduce ? false : { width: 0 }}
                  whileInView={{ width: `${row.pct}%` }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.9, delay: index * 0.12, ease: "easeOut" }}
                  style={reduce ? { width: `${row.pct}%` } : undefined}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
