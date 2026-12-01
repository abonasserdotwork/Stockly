
import axiosClient from "./axiosClient";

const settingsService = {
  getNotifications: async () => {
    const { data } = await axiosClient.get("/profile/notifications");
    return data;
  },

  updateNotifications: async (preferences) => {
    const { data } = await axiosClient.patch(
      "/profile/notifications",
      preferences
    );
    return data;
  },

  changePassword: async (payload) => {
    const { data } = await axiosClient.patch(
      "/profile/password",
      payload
    );
    return data;
  },
};

export default settingsService;
