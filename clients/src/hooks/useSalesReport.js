import { useCallback, useEffect, useRef, useState } from "react";
import { reportsService } from "../services/reportsService";
import { getErrorMessage } from "../utils/getErrorMessage";

// params = { from, to, page, limit }, or null to skip loading (for example while the dates are invalid)
export function useSalesReport(params) {
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const latestRequest = useRef(0); // only the newest request may update state
  const paramsKey = JSON.stringify(params);

  const refresh = useCallback(async () => {
    const query = JSON.parse(paramsKey);
    const requestId = ++latestRequest.current;
    if (!query) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const data = await reportsService.getSales(query);
      if (requestId !== latestRequest.current) return;
      setReport(data);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      console.error("Failed to load sales report:", err);
      setError(getErrorMessage(err));
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { report, isLoading, error, refresh };
}