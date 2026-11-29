import axiosClient from "./axiosClient";

export const salesService = {
  async getAll(params = {}) {
    const { data } = await axiosClient.get("/sales", { params });
    return { items: data.data, pagination: data.pagination };
  },
  async create(payload) {
    const { data } = await axiosClient.post("/sales", payload);
    return data.data;
  },
  async cancel(id) {
    const { data } = await axiosClient.patch(`/sales/${id}/cancel`);
    return data.data;
  },
};
