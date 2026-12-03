import { Link } from "react-router-dom";
import logo from "/assets/logo-full.svg";
import { useLanguage } from "../hooks/useLanguage";

const YEAR = new Date().getFullYear();

export default function PublicFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border bg-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <img src={logo} alt="Stockly" className="h-7 w-auto" />
          <p className="text-sm text-muted">{t("Inventory management for small businesses.")}</p>
        </div>
        <nav aria-label={t("Footer")} className="flex items-center gap-5 text-sm font-semibold">
          <Link to="/login">{t("Log in")}</Link>
          <Link to="/register">{t("Register")}</Link>
        </nav>
        <p className="text-xs text-muted">© {YEAR} Stockly</p>
      </div>
    </footer>
  );
}
