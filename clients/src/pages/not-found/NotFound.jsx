import { Link } from "react-router-dom";
import CatBike from "../../components/ui/CatBike";
import notFoundImage from "/assets/images/Not-Found.jpeg";
import { useLanguage } from "../../hooks/useLanguage";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-center gap-10 overflow-hidden bg-cover bg-center px-4 text-center"
      style={{ backgroundImage: `url(${notFoundImage})` }}
    >
      {/* Pine overlay keeps the white text readable on any photo (AA) */}
      <div aria-hidden="true" className="absolute inset-0 bg-sidebar/60" />

      <div className="relative z-10">
        <h1 className="mb-4 text-4xl font-bold text-white">{t("404 - Page Not Found")}</h1>
        <p className="mx-auto max-w-md text-lg text-page/90">
          {t("The page you are looking for does not exist. Please check the URL or return to the homepage.")}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-12 items-center rounded-lg bg-white px-6 text-sm font-semibold text-sidebar transition hover:bg-accent-warm hover:text-sidebar"
        >
          {t("Back to home")}
        </Link>
      </div>

      {/* The cat rides across the screen along a road line */}
      <div className="relative z-10 w-full overflow-hidden">
        <div className="animate-ride w-fit">
          <CatBike />
        </div>
        <div className="h-1 w-full rounded-full bg-accent-warm/50" />
      </div>
    </main>
  );
}