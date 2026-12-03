
import CategoryModal from "./CategoryModal";
import { useLanguage } from "../../../hooks/useLanguage";

export default function CategoryDeleteDialog({
  category,
  onClose,
  onConfirm,
}) {
  const { t } = useLanguage();
  if (!category) return null;

  const hasProducts = Number(category.products_count) > 0;

  return (
    <CategoryModal
      title="Delete category"
      onClose={onClose}
    >
      {hasProducts ? (
        <>
          <p className="text-sm leading-6 text-ink">
            {t('"{{name}}" has {{count}} products. You can\'t delete this category until those products are moved or deleted.', {
              name: category.name,
              count: category.products_count,
            })}
          </p>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border px-4 py-2 font-semibold hover:bg-page"
            >
              {t("Close")}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm leading-6 text-ink">
            {t('Delete "{{name}}"? This can\'t be undone.', { name: category.name })}
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border px-4 py-2 font-semibold hover:bg-page"
            >
              {t("Cancel")}
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="rounded-lg border border-danger bg-danger px-4 py-2 font-semibold text-surface transition hover:bg-danger/90"
            >
              {t("Delete category")}
            </button>
          </div>
        </>
      )}
    </CategoryModal>
  );
}
