import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Notify AuthContext when an active session expires or an account is offboarded
let onSessionExpired = null;
export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAttempt = url.includes("/auth/login") || url.includes("/auth/me");
    if (status === 401 && !isAuthAttempt && onSessionExpired) {
      const message =
        error.response?.data?.error?.message ||
        "Your session has expired. Please sign in again.";
      onSessionExpired(message);
    }
    return Promise.reject(error);
  }
);

export default api;
