import { Link } from "react-router-dom";
import LiveBackground from "../../ui/LiveBackground";
import { useLanguage } from "../../../hooks/useLanguage";

// Same live background, dark version, so the page ends on the same idea it opened with.
export default function CtaSection() {
  const { t } = useLanguage();

  return (
    <section className="px-4 pb-20 sm:px-6">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-sidebar px-6 py-16 text-center sm:py-20">
        <LiveBackground tone="dark" />
        <div className="relative z-10">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t("Ready to know what’s on your shelves?")}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-white/80 sm:text-lg">
            {t("Create an account and add your first product in a few minutes.")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex h-12 items-center rounded-lg bg-white px-6 text-sm font-semibold text-sidebar transition hover:-translate-y-0.5 hover:bg-accent-warm hover:text-sidebar"
            >
              {t("Create an account")}
            </Link>
            <Link
              to="/login"
              className="inline-flex h-12 items-center rounded-lg border border-white/30 px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
            >
              {t("Log in")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
