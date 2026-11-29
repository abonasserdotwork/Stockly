
import axiosClient from "./axiosClient";

const profileService = {
  // Update personal information
  updateProfile: async (payload) => {
    const { data } = await axiosClient.patch("/profile", payload);
    return data;
  },

  // Request verification code for a new email
  requestEmailChange: async (email) => {
    const { data } = await axiosClient.post(
      "/profile/email/request",
      { email }
    );
    return data;
  },

  // Verify the new email address
  verifyEmailChange: async (code) => {
    const { data } = await axiosClient.post(
      "/profile/email/verify",
      { code }
    );
    return data;
  },

  // Upload or replace profile picture
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append("avatar", file);

    const { data } = await axiosClient.post(
      "/profile/avatar",
      formData
    );

    return data;
  },

  // Remove profile picture
  removeAvatar: async () => {
    const { data } = await axiosClient.delete("/profile/avatar");
    return data;
  },
};

export default profileService;
