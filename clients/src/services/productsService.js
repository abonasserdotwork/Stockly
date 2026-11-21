import axiosClient from "./axiosClient";

export const productsService = {
  // params: { search, category, status, stock, sort, page, limit }
  async getAll(params = {}) {
    const { data } = await axiosClient.get("/products", { params });
    return { items: data.data, pagination: data.pagination };
  },
  async getById(id) {
    const { data } = await axiosClient.get(`/products/${id}`);
    return data.data;
  },
  async create(payload) {
    const { data } = await axiosClient.post("/products", payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await axiosClient.put(`/products/${id}`, payload);
    return data.data;
  },
  async archive(id) {
    const { data } = await axiosClient.patch(`/products/${id}/archive`);
    return data.data;
  },
  async restore(id) {
    const { data } = await axiosClient.patch(`/products/${id}/restore`);
    return data.data;
  },
};