import axiosClient from "./axiosClient";

// Server returns { success, user }; auth tokens are stored in HttpOnly cookies.
export async function login({ email, password }) {
  const { data } = await axiosClient.post("/auth/login", { email, password });

  if (!data.success) {
    const error = new Error(data.message || "Unable to log in.");
    error.response = { data };
    throw error;
  }

  return data;
}

export async function register({ name, email, password }) {
  const { data } = await axiosClient.post("/auth/register", { name, email, password });
  return data;
}

export async function verifyEmail({ email, code }) {
  const { data } = await axiosClient.post("/auth/verify-email", { email, code });
  return data;
}

export async function resendEmailVerification(email) {
  const { data } = await axiosClient.post("/auth/resend-verification", { email });
  return data;
}

export async function requestPasswordReset(email) {
  const { data } = await axiosClient.post("/auth/forgot-password", { email });
  return data;
}

export async function resetPassword({ email, code, password, confirmPassword }) {
  const { data } = await axiosClient.post("/auth/reset-password", {
    email,
    code,
    password,
    confirmPassword,
  });
  return data;
}

export async function getMe() {
  const { data } = await axiosClient.get("/auth/me");
  return data.user ?? null;
}

export async function logout() {
  await axiosClient.post("/auth/logout");
}