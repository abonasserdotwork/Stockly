import { useTranslation } from "react-i18next";

export function useLanguage() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;

  return {
    t,
    language,
    isArabic: language === "ar",
    setLanguage: (nextLanguage) => i18n.changeLanguage(nextLanguage),
    toggleLanguage: () => i18n.changeLanguage(language === "ar" ? "en" : "ar"),
  };
}
