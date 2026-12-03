import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";
import { useLanguage } from "../../hooks/useLanguage";

export default function Pagination({ page, totalPages, total, limit, onPageChange }) {
  const { t } = useLanguage();
  if (!total) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav
      aria-label={t("Pagination")}
      className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row"
    >
      <p className="text-sm text-muted">
        {t("Showing {{from}}–{{to}} of {{total}}", { from, to, total })}
      </p>
      <div className="flex items-center gap-3">
        <Button variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
          {t("Previous")}
        </Button>
        <span className="text-sm text-muted">
          {t("Page {{page}} of {{totalPages}}", { page, totalPages })}
        </span>
        <Button variant="outline" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          {t("Next")}
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}