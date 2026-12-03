import axiosClient from "./axiosClient";

const notificationsService = {
  getAll: async () => {
    const { data } = await axiosClient.get("/notifications");
    return data;
  },

  markRead: async (id) => {
    const { data } = await axiosClient.patch(`/notifications/${id}/read`);
    return data;
  },

  markAllRead: async () => {
    const { data } = await axiosClient.patch("/notifications/read-all");
    return data;
  },
};

export default notificationsService;