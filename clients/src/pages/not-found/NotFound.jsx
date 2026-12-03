import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import CatBike from "../../components/ui/CatBike";
import "./CatBike.css";
import notFoundImage from "/assets/images/Not-Found.jpeg";
import { useLanguage } from "../../hooks/useLanguage";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <main
      className="stockly-not-found relative isolate flex min-h-[calc(100svh-4rem)] flex-col items-center justify-between overflow-hidden bg-cover bg-center px-5 pb-8 pt-16 text-center sm:min-h-screen sm:pt-20"
      style={{ backgroundImage: `url(${notFoundImage})` }}
    >
      {/* Preserve the existing forest photograph; this graded overlay makes the art feel lit by it. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[#10271d]/65"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#10271d]/35 via-transparent to-[#07160f]/75"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[18%] -z-10 h-28 bg-gradient-to-t from-[#17291d]/55 to-transparent blur-xl"
      />

      <section className="relative z-10 mx-auto w-full max-w-2xl">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f0e4c8] shadow-lg backdrop-blur-sm">
          <Compass size={20} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.32em] text-[#d7c9a8]">
          Stockly · Lost in the woods
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-md sm:text-5xl">
          {t("404 - Page Not Found")}
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-white/85 drop-shadow sm:text-lg">
          {t(
            "The page you are looking for does not exist. Please check the URL or return to the homepage.",
          )}
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-[#f0e4c8] px-6 text-sm font-bold text-[#203c2c] shadow-[0_8px_24px_rgb(0_0_0_/_22%)] transition duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0e4c8]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t("Back to home")}
        </Link>
      </section>

      {/* Animated cat and bicycle — one unified rider */}
      <div className="cat-bike-track" aria-hidden="true">
        <div className="cat-bike-rider">
          <img
            src="/assets/images/cat-bike-realistic.png"
            alt=""
            draggable="false"
          />
        </div>

        <div className="cat-bike-ground" />
      </div>

      <div className="absolute bottom-5 left-0 h-px w-full bg-accent-warm/40" />
    </main>
  );
}
