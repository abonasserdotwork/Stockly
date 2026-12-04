import logoLight from "/assets/logo-full.svg";
import logoDark from "/assets/logo-full-light.svg";
import { useTheme } from "../../context/ThemeContext";

export default function Logo({ className = "" }) {
  const { isDark } = useTheme();
  return <img src={isDark ? logoDark : logoLight} alt="Stockly" className={className} />;
}