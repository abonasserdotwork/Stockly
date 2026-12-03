import { AlertCircle } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage";

export default function Alert({ children }) {
  const { t } = useLanguage();
  // If there is no message, show nothing at all
  if (!children) return null;

  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-2 rounded-md bg-danger-soft p-3 text-sm text-ink"
    >
      <AlertCircle className="mt-px h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
      <p>{typeof children === "string" ? t(children) : children}</p>
    </div>
  );
}