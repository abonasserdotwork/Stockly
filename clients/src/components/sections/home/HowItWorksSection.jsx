const steps = [
  {
    title: "Add your products",
    text: "Create categories and suppliers, then add products with a SKU, price and starting stock.",
  },
  {
    title: "Keep stock honest",
    text: "Adjust stock with a reason. Every change lands in the movement history.",
  },
  {
    title: "Sell and see the result",
    text: "Record sales and watch the dashboard and reports update.",
  },
];

// Real sequence, so the numbers carry meaning here.
export default function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <section className="border-y border-border bg-surface/70 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="mx-auto max-w-2xl text-center text-3xl font-bold tracking-tight sm:text-4xl">
          {t("Up and running in three steps")}
        </h2>

        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          <span
            aria-hidden="true"
            className="absolute left-[17%] right-[17%] top-6 hidden border-t-2 border-dashed border-accent md:block"
          />
          {steps.map((step, index) => (
            <li key={step.title} className="relative text-center">
              <span className="relative z-10 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-white ring-8 ring-page">
                {index + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-ink">{t(step.title)}</h3>
              <p className="mx-auto mt-1.5 max-w-xs text-sm leading-6 text-muted">{t(step.text)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
import { useLanguage } from "../../../hooks/useLanguage";

