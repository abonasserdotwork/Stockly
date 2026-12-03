import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import HeroPreview from "./HeroPreview";
import { useLanguage } from "../../../hooks/useLanguage";

const points = ["Products and stock in one place", "Sales with printable receipts", "Reports that match your data"];

export default function HeroSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  // One orchestrated entrance: each piece rises in, one after another
  const rise = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 text-center sm:px-6 sm:pt-24">
      <motion.h1
        {...rise(0)}
        className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl sm:leading-[1.05]"
      >
        {t("Know what’s on your shelves.")}
      </motion.h1>

      <motion.p {...rise(0.12)} className="mx-auto mt-5 max-w-xl text-base text-muted sm:text-lg">
        {t("Stockly helps small businesses track products, stock levels and sales, so you always know what to reorder.")}
      </motion.p>

      <motion.div {...rise(0.24)} className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/register"
          className="group inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-primary-hover hover:text-white hover:shadow-pop"
        >
          {t("Create an account")}
          <ArrowRight size={16} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link
          to="/login"
          className="inline-flex h-12 items-center rounded-lg border border-border bg-surface px-6 text-sm font-semibold text-primary transition hover:-translate-y-0.5 hover:bg-page"
        >
          {t("Log in")}
        </Link>
      </motion.div>

      <motion.ul
        {...rise(0.36)}
        className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted"
      >
        {points.map((point) => (
          <li key={point} className="flex items-center gap-1.5">
            <Check size={15} className="text-success" aria-hidden="true" />
            {t(point)}
          </li>
        ))}
      </motion.ul>

      <motion.div {...rise(0.5)}>
        <HeroPreview />
      </motion.div>
    </section>
  );
}
