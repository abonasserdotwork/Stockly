import { useCallback, useEffect, useRef, useState } from "react";
import { productsService } from "../services/productsService";

// params example: { search: "milk", page: 2, stock: "low" }
export function useProducts(params = {}) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Only the newest request may update state (fast typing = several requests in flight)
  const latestRequest = useRef(0);
  const paramsKey = JSON.stringify(params);

  const refresh = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setIsLoading(true);
    setError("");
    try {
      const { items, pagination } = await productsService.getAll(JSON.parse(paramsKey));
      if (requestId !== latestRequest.current) return;
      setProducts(items);
      setPagination(pagination);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      console.error("Failed to load products:", err);
      setError("Couldn't load products.");
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // The list is filtered and paginated, so after a change we reload instead of patching local state
  const createProduct = useCallback(async (data) => {
    const created = await productsService.create(data);
    await refresh();
    return created;
  }, [refresh]);

  const updateProduct = useCallback(async (id, data) => {
    const updated = await productsService.update(id, data);
    await refresh();
    return updated;
  }, [refresh]);

  const archiveProduct = useCallback(async (id) => {
    await productsService.archive(id);
    await refresh();
  }, [refresh]);

  const restoreProduct = useCallback(async (id) => {
    await productsService.restore(id);
    await refresh();
  }, [refresh]);

  return { products, pagination, isLoading, error, refresh, createProduct, updateProduct, archiveProduct, restoreProduct };
}