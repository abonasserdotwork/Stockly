import { Languages } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage";

export default function LanguageToggle({ className = "" }) {
  const { isArabic, toggleLanguage, t } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t(`Switch language to ${isArabic ? "English" : "Arabic"}`)}
      title={t(`Switch language to ${isArabic ? "English" : "Arabic"}`)}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-ink transition-colors hover:bg-page ${className}`}
    >
      <Languages size={17} aria-hidden="true" />
      <span>{isArabic ? "English" : "العربية"}</span>
    </button>
  );
}
