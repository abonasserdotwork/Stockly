import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  ChartNoAxesCombined,
  Package,
  ReceiptText,
  ShieldCheck,
  Tags,
} from "lucide-react";
import { useLanguage } from "../../../hooks/useLanguage";

const history = [
  { icon: ArrowDownToLine, change: "+24", text: "Supplier delivery" },
  { icon: ArrowUpFromLine, change: "−3", text: "Sale INV-1042" },
  { icon: ArrowUpFromLine, change: "−2", text: "Damaged goods" },
];

// Hovering a card lights up the spot under the pointer.
function FeatureCard({ icon: Icon, title, text, className = "", children }) {
  const { t } = useLanguage();

  function handleMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  return (
    <article
      onPointerMove={handleMove}
      className={`group relative overflow-hidden rounded-2xl border border-border bg-surface/85 p-6 shadow-card backdrop-blur-sm transition duration-300 hover:shadow-pop ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--color-accent) 32%, transparent), transparent 70%)",
        }}
      />
      <div className="relative">
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
          <Icon size={20} aria-hidden="true" />
        </span>
        <h3 className="text-lg font-semibold text-ink">{t(title)}</h3>
        <p className="mt-1.5 text-sm leading-6 text-muted">{t(text)}</p>
        {children}
      </div>
    </article>
  );
}

export default function FeaturesSection() {
  const { t } = useLanguage();

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("Stock, sales and suppliers, in one calm place")}
        </h2>
        <p className="mt-3 text-muted sm:text-lg">
          {t("Everything a small shop does every day, without the spreadsheet.")}
        </p>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <FeatureCard
          icon={Boxes}
          title="Stock you can trust"
          text="Adjust stock with a reason. Every change is written to a history, so you can see who changed what and when."
          className="md:col-span-2"
        >
          <ul className="mt-5 space-y-2 rounded-xl border border-border bg-page/80 p-3">
            {history.map(({ icon: Icon, change, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <Icon size={15} className="text-primary" aria-hidden="true" />
                <span className="w-8 font-bold text-ink">{change}</span>
                <span className="text-muted">{t(text)}</span>
              </li>
            ))}
          </ul>
        </FeatureCard>

        <FeatureCard
          icon={ReceiptText}
          title="Sales and receipts"
          text="Record a sale, print the receipt, and get stopped automatically when there isn’t enough stock."
        />
        <FeatureCard
          icon={Package}
          title="Products"
          text="Create, edit, archive and restore. Search, filter and sort without leaving the page."
        />
        <FeatureCard
          icon={Tags}
          title="Categories and suppliers"
          text="Group products and link each one to the supplier who provides it."
        />
        <FeatureCard
          icon={ChartNoAxesCombined}
          title="Dashboard and reports"
          text="See low stock, recent sales and revenue for any date range."
        />
      </div>

      <p className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 text-center text-sm text-muted">
        <ShieldCheck size={16} className="shrink-0 text-primary" aria-hidden="true" />
        {t("Private by default: every page sits behind a sign-in.")}
      </p>
    </section>
  );
}
