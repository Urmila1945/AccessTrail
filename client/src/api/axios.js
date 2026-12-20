
import axios from "axios";

// Backend API URL
const getBaseURL = () => {
  const envURL = import.meta.env.VITE_API_URL;

  if (!envURL) {
    return "/api";
  }

  const cleanURL = envURL.replace(/\/+$/, "");

  // Ensure the backend URL always ends with /api
  if (cleanURL.endsWith("/api")) {
    return cleanURL;
  }

  return cleanURL + "/api";
};

const api = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Handle expired sessions
let onSessionExpired = null;

export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn;
};

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    const isAuthAttempt =
      url.includes("/auth/login") ||
      url.includes("/auth/me");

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
