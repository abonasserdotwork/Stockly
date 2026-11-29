import axiosClient from "./axiosClient";

export const reportsService = {
  // params: { from, to, page, limit }  (dates as YYYY-MM-DD)
  // returns { range, summary, series, topProducts, sales, pagination }
  async getSales(params = {}) {
    const { data } = await axiosClient.get("/reports/sales", { params });
    return data.data;
  },
};