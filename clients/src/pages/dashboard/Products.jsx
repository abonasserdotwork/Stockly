import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import { useSuppliers } from "../../hooks/useSuppliers";
import { useDebounce } from "../../hooks/useDebounce";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { useLanguage } from "../../hooks/useLanguage";

import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import Toast from "../../components/ui/Toast";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import ProductToolbar from "../../components/sections/products/ProductToolbar";
import ProductTable from "../../components/sections/products/ProductTable";
import ProductForm from "../../components/sections/products/ProductForm";

const PAGE_SIZE = 10;

export default function Products() {
  const { t } = useLanguage();
  const { categories } = useCategories();
  const { suppliers } = useSuppliers();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("active");
  const [stock, setStock] = useState("");
  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState(null); // {} = new product
  const [archiving, setArchiving] = useState(null);
  const [message, setMessage] = useState("");
  const { isAdmin } = useAuth();
  const debouncedSearch = useDebounce(search);

  const {
    products,
    pagination,
    isLoading,
    error,
    refresh,
    createProduct,
    updateProduct,
    archiveProduct,
    restoreProduct,
  } = useProducts({
    search: debouncedSearch.trim() || undefined,
    category: category || undefined,
    status,
    stock: stock || undefined,
    sort,
    page,
    limit: PAGE_SIZE,
  });

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [message]);

  // Any filter change goes back to page 1
  const withPageReset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const filtersActive = Boolean(
    search.trim() || category || stock || status !== "active",
  );

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setStatus("active");
    setStock("");
    setPage(1);
  };

  const handleSave = async (data) => {
    if (editing?.id) {
      await updateProduct(editing.id, data);
      setMessage("Product updated");
    } else {
      await createProduct(data);
      setMessage("Product added");
    }
    setEditing(null);
  };

  const handleArchive = async () => {
    if (!archiving?.id) return;
    try {
      await archiveProduct(archiving.id);
      if (products.length === 1 && page > 1) setPage(page - 1);
      setMessage("Product archived");
    } catch (err) {
      console.error("Failed to archive product:", err);
      setMessage(getErrorMessage(err));
    } finally {
      setArchiving(null);
    }
  };

  const handleRestore = async (product) => {
    try {
      await restoreProduct(product.id);
      setMessage("Product restored");
    } catch (err) {
      console.error("Failed to restore product:", err);
      setMessage(getErrorMessage(err));
    }
  };

  const firstLoad = isLoading && products.length === 0;

  return (
    <section className="w-full p-4 text-ink sm:p-6">
      <header className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="mb-1 text-2xl font-bold">{t("Products")}</h1>
          <p className="text-sm text-muted">
            {t("Everything you sell, with price and stock at a glance.")}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setEditing({})}>{t("Add product")}</Button>
        )}
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <ProductToolbar
          search={search}
          onSearchChange={withPageReset(setSearch)}
          category={category}
          onCategoryChange={withPageReset(setCategory)}
          status={status}
          onStatusChange={withPageReset(setStatus)}
          stock={stock}
          onStockChange={withPageReset(setStock)}
          sort={sort}
          onSortChange={withPageReset(setSort)}
          categories={categories}
        />

        {firstLoad ? (
          <div
            className="space-y-3 p-4"
            aria-busy="true"
            aria-label={t("Loading products")}
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="skeleton h-12 w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="p-4">
            <ErrorState message={error} onRetry={refresh} />
          </div>
        ) : products.length === 0 ? (
          <div className="p-4">
            {filtersActive ? (
              <EmptyState
                icon={Package}
                title={t("No products match these filters")}
                message={t("Try a different search or clear the filters.")}
                action={
                  <Button variant="outline" onClick={clearFilters}>
                    {t("Clear filters")}
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={Package}
                title={t("No products yet")}
                message={t("Add your first product to start tracking stock.")}
                action={
                  isAdmin ? (
                    <Button onClick={() => setEditing({})}>
                      {t("Add product")}
                    </Button>
                  ) : undefined
                }
              />
            )}
          </div>
        ) : (
          <div
            className={isLoading ? "opacity-60 transition" : "transition"}
            aria-busy={isLoading}
          >
            <ProductTable
              products={products}
              canEdit={isAdmin}
              onEdit={setEditing}
              onArchive={setArchiving}
              onRestore={handleRestore}
            />
          </div>
        )}

        {!error && !firstLoad && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        )}
      </div>

      {editing && (
        <Modal
          title={t(editing.id ? "Edit product" : "Add product")}
          size="lg"
          onClose={() => setEditing(null)}
        >
          <ProductForm
            product={editing}
            categories={categories}
            suppliers={suppliers}
            onSave={handleSave}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}

      {archiving && (
        <Modal title={t("Archive product")} onClose={() => setArchiving(null)}>
          <p className="text-sm leading-6 text-ink">
            {t(
              'Archive "{{name}}"? It will be hidden from the product list. You can restore it any time from the Archived filter.',
              { name: archiving.name },
            )}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setArchiving(null)}>
              {t("Cancel")}
            </Button>
            <button
              type="button"
              onClick={handleArchive}
              className="h-11 rounded-md border border-danger bg-danger px-4 text-sm font-semibold text-white transition hover:bg-danger/90"
            >
              {t("Archive product")}
            </button>
          </div>
        </Modal>
      )}

      <Toast message={message} />
    </section>
  );
}
