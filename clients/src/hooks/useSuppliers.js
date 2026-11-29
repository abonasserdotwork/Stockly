import { useCallback, useEffect, useState } from "react";
import { suppliersService } from "../services/suppliersService";

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await suppliersService.getAll();
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load suppliers:", err);
      setError("Couldn't load suppliers.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const createSupplier = useCallback(async (payload) => {
    const created = await suppliersService.create(payload);
    setSuppliers((current) => [created, ...current]);
    return created;
  }, []);

  const updateSupplier = useCallback(async (id, payload) => {
    const updated = await suppliersService.update(id, payload);
    setSuppliers((current) =>
      current.map((supplier) => (supplier.id === id ? updated : supplier)),
    );
    return updated;
  }, []);

  const deleteSupplier = useCallback(async (id) => {
    await suppliersService.remove(id);
    setSuppliers((current) => current.filter((supplier) => supplier.id !== id));
  }, []);

  return { suppliers, isLoading, error, refresh, createSupplier, updateSupplier, deleteSupplier };
}
