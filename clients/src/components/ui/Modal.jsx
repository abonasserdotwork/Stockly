import { useEffect, useId } from "react";
import { X } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage";

const sizes = { md: "max-w-md", lg: "max-w-2xl" };

export default function Modal({ title, onClose, size = "md", children }) {
  const titleId = useId();
  const { t } = useLanguage();

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-sidebar/45 p-4 sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${sizes[size]} rounded-xl bg-surface p-6 shadow-pop`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg font-bold text-ink">{t(title)}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close")}
            className="rounded-lg p-1.5 text-muted transition hover:bg-page hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}