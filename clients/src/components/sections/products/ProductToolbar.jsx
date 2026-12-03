import { Search } from "lucide-react";
import { useLanguage } from "../../../hooks/useLanguage";

const selectClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

export default function ProductToolbar({
  search, onSearchChange,
  category, onCategoryChange,
  status, onStatusChange,
  stock, onStockChange,
  sort, onSortChange,
  categories,
}) {
  const { t } = useLanguage();
  return (
    <div className="grid gap-2 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
      <label className="relative sm:col-span-2 lg:col-span-1">
        <span className="sr-only">{t("Search products")}</span>
        <Search
          size={17}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t("Search name or SKU")}
          className="h-11 w-full rounded-lg border border-border bg-surface pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </label>

      <label>
        <span className="sr-only">{t("Filter by category")}</span>
        <select value={category} onChange={(e) => onCategoryChange(e.target.value)} className={selectClass}>
          <option value="">{t("All categories")}</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">{t("Filter by status")}</span>
        <select value={status} onChange={(e) => onStatusChange(e.target.value)} className={selectClass}>
          <option value="active">{t("Active")}</option>
          <option value="archived">{t("Archived")}</option>
          <option value="all">{t("Active and archived")}</option>
        </select>
      </label>

      <label>
        <span className="sr-only">{t("Filter by stock")}</span>
        <select value={stock} onChange={(e) => onStockChange(e.target.value)} className={selectClass}>
          <option value="">{t("All stock")}</option>
          <option value="in">{t("In stock")}</option>
          <option value="low">{t("Low stock")}</option>
          <option value="out">{t("Out of stock")}</option>
        </select>
      </label>

      <label>
        <span className="sr-only">{t("Sort products")}</span>
        <select value={sort} onChange={(e) => onSortChange(e.target.value)} className={selectClass}>
          <option value="-createdAt">{t("Newest first")}</option>
          <option value="createdAt">{t("Oldest first")}</option>
          <option value="name">{t("Name A to Z")}</option>
          <option value="-name">{t("Name Z to A")}</option>
          <option value="price">{t("Price, low to high")}</option>
          <option value="-price">{t("Price, high to low")}</option>
          <option value="quantity">{t("Stock, low to high")}</option>
          <option value="-quantity">{t("Stock, high to low")}</option>
        </select>
      </label>
    </div>
  );
}