import axiosClient from "./axiosClient";

export const suppliersService = {
  async getAll() {
    const { data } = await axiosClient.get("/suppliers");
    return data.data;
  },
  async create(payload) {
    const { data } = await axiosClient.post("/suppliers", payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await axiosClient.put(`/suppliers/${id}`, payload);
    return data.data;
  },
  async remove(id) {
    await axiosClient.delete(`/suppliers/${id}`);
  },
};
