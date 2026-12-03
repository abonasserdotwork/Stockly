import HeroSection from "../../components/sections/home/HeroSection";
import FeaturesSection from "../../components/sections/home/FeaturesSection";
import HowItWorksSection from "../../components/sections/home/HowItWorksSection";
import StockShowcaseSection from "../../components/sections/home/StockShowcaseSection";
import CtaSection from "../../components/sections/home/CtaSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <StockShowcaseSection />
      <CtaSection />
    </>
  );
}
