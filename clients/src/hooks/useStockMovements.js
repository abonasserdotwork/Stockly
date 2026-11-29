import { useCallback, useEffect, useRef, useState } from "react";
import { stockService } from "../services/stockService";

export function useStockMovements(params = {}) {
  const [movements, setMovements] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const latestRequest = useRef(0); // only the newest request may update state
  const paramsKey = JSON.stringify(params);

  const refresh = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setIsLoading(true);
    setError("");
    try {
      const { items, pagination } = await stockService.getMovements(JSON.parse(paramsKey));
      if (requestId !== latestRequest.current) return;
      setMovements(items);
      setPagination(pagination);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      console.error("Failed to load stock movements:", err);
      setError("Couldn't load stock history.");
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { movements, pagination, isLoading, error, refresh };
}