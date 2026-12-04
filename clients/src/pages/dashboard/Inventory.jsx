import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import InventoryHeader from "../../components/sections/inventory/InventoryHeader";
import InventorySummary from "../../components/sections/inventory/InventorySummary";
import StockAdjustmentModal from "../../components/sections/inventory/StockAdjustmentModal";
import StockLevels from "../../components/sections/inventory/StockLevels";
import StockMovementHistory from "../../components/sections/inventory/StockMovementHistory";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { useProducts } from "../../hooks/useProducts";
import { useStockMovements } from "../../hooks/useStockMovements";
import { useAuth } from "../../context/AuthContext";
import { stockService } from "../../services/stockService";
import { getStockStatus } from "../../utils/stockStatus";
import { useLanguage } from "../../hooks/useLanguage";

// Defined outside the component so the object stays the same between renders
const PRODUCT_PARAMS = { status: "active", sort: "name", limit: 100 };
const MOVEMENTS_PAGE_SIZE = 10;

function Inventory() {
  const { t } = useLanguage();
  const { isAdmin } = useAuth();
  const {
    products: fetchedProducts,
    pagination,
    isLoading,
    error,
    refresh: refreshProducts,
  } = useProducts(PRODUCT_PARAMS);

  const [movementPage, setMovementPage] = useState(1);
  const {
    movements,
    pagination: movementPagination,
    isLoading: movementsLoading,
    error: movementsError,
    refresh: refreshMovements,
  } = useStockMovements({ page: movementPage, limit: MOVEMENTS_PAGE_SIZE });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [stockFilter, setStockFilter] = useState("All stock");
  const [adjustingProduct, setAdjustingProduct] = useState(null);
  const [notice, setNotice] = useState("");

  // The API sends category as { id, name }; the Inventory components expect the name
  const products = useMemo(
    () => fetchedProducts.map((product) => ({ ...product, category: product.category?.name ?? "No category" })),
    [fetchedProducts],
  );

  const lowStockProducts = useMemo(
    () => products.filter((product) => product.quantity <= product.reorderLevel),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const status = getStockStatus(product);
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.sku.toLowerCase().includes(normalizedSearch);
      const matchesCategory =
        categoryFilter === "All categories" || product.category === categoryFilter;
      const matchesStock =
        stockFilter === "All stock" ||
        (stockFilter === "Low stock" && status === "low") ||
        (stockFilter === "In stock" && status === "in") ||
        (stockFilter === "Out of stock" && status === "out");

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [categoryFilter, products, search, stockFilter]);

  const totalUnits = products.reduce((total, product) => total + product.quantity, 0);

  function openAdjustment(product) {
    setAdjustingProduct(product);
    setNotice("");
  }

  function closeAdjustment() {
    setAdjustingProduct(null);
  }

  // Errors are NOT caught here: the modal catches them and shows them under the form
  async function saveAdjustment(payload) {
    const { product } = await stockService.adjust(payload);
    await refreshProducts();
    if (movementPage === 1) await refreshMovements();
    else setMovementPage(1); // changing the page reloads the history by itself
    setNotice(`${t("Stock updated for")} ${product.name}.`);
    closeAdjustment();
  }

  const firstLoad = isLoading && products.length === 0;

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <InventoryHeader
        onAdjustStock={isAdmin ? () => products[0] && openAdjustment(products[0]) : undefined}
      />

      {notice && (
        <p className="rounded-xl border border-success/30 bg-success-soft px-4 py-3 text-sm font-medium text-ink" role="status">
          {notice}
        </p>
      )}

      {firstLoad ? (
        <div className="space-y-3" aria-busy="true" aria-label={t("Loading inventory")}>
          <div className="skeleton h-28 w-full" />
          <div className="skeleton h-72 w-full" />
        </div>
      ) : error ? (
        <ErrorState title={t("Unable to load inventory")} message={error} onRetry={refreshProducts} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title={t("No products to track yet")}
          message={t("Add products first, then manage their stock here.")}
          action={
            <Link to="/dashboard/products" className="font-semibold text-primary underline">
              {t("Go to Products")}
            </Link>
          }
        />
      ) : (
        <>
          {pagination.total > PRODUCT_PARAMS.limit && (
            <p className="rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-ink" role="status">
              {t("Showing the first {{limit}} of {{total}} active products.", {
                limit: PRODUCT_PARAMS.limit,
                total: pagination.total,
              })}
            </p>
          )}

          <InventorySummary
            products={products}
            lowStockCount={lowStockProducts.length}
            totalUnits={totalUnits}
          />

          <StockLevels
            products={products}
            filteredProducts={filteredProducts}
            lowStockProducts={lowStockProducts}
            search={search}
            onSearchChange={setSearch}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            stockFilter={stockFilter}
            onStockFilterChange={setStockFilter}
            onAdjustStock={isAdmin ? openAdjustment : undefined}
          />
        </>
      )}

      <StockMovementHistory
        movements={movements}
        isLoading={movementsLoading}
        error={movementsError}
        onRetry={refreshMovements}
        pagination={movementPagination}
        onPageChange={setMovementPage}
      />

      {adjustingProduct && (
        <StockAdjustmentModal
          products={products}
          initialProduct={adjustingProduct}
          onClose={closeAdjustment}
          onSave={saveAdjustment}
        />
      )}
    </div>
  );
}

export default Inventory;