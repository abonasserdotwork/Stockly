import { useCallback, useEffect, useRef, useState } from "react";
import { salesService } from "../services/salesService";

export function useSalesOrders(params = {}) {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const latestRequest = useRef(0);
  const paramsKey = JSON.stringify(params);

  const refresh = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setIsLoading(true);
    setError("");
    try {
      const result = await salesService.getAll(JSON.parse(paramsKey));
      if (requestId !== latestRequest.current) return;
      setOrders(result.items);
      setPagination(result.pagination);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      console.error("Failed to load sales orders:", err);
      setError("Couldn't load sales orders.");
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    const timer = window.setTimeout(() => refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const createOrder = useCallback(async (payload) => {
    const created = await salesService.create(payload);
    await refresh();
    return created;
  }, [refresh]);

  const cancelOrder = useCallback(async (id) => {
    await salesService.cancel(id);
    await refresh();
  }, [refresh]);

  return { orders, pagination, isLoading, error, refresh, createOrder, cancelOrder };
}
