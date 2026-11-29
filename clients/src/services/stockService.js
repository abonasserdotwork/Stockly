import axiosClient from "./axiosClient";

export const stockService = {
  // payload: { productId, change (signed whole number), reason }
  async adjust(payload) {
    const { data } = await axiosClient.post("/stock/adjust", payload);
    return data.data; // { product, movement }
  },
  // params: { productId, type, page, limit }
  async getMovements(params = {}) {
    const { data } = await axiosClient.get("/stock/movements", { params });
    return { items: data.data, pagination: data.pagination };
  },
};