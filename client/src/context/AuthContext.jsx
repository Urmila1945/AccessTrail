import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { login as apiLogin, logout as apiLogout, getMe } from "../api/endpoints.js";
import { setSessionExpiredHandler } from "../api/axios.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState("");

  useEffect(() => {
    setSessionExpiredHandler((message) => {
      setUser(null);
      setSessionNotice(message || "Your session has expired. Please sign in again.");
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  useEffect(() => {
    getMe()
      .then((r) => setUser(r.data.data))
      .catch((err) => {
        setUser(null);
        // Only show a notice if the server specifically said session expired / offboarded
        const msg = err.response?.data?.error?.message || "";
        if (err.response?.status === 401 && msg && msg !== "Not authenticated") {
          setSessionNotice(msg);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const r = await apiLogin({ email: email.toLowerCase().trim(), password });
    setSessionNotice("");
    setUser(r.data.data);
  };

  const logout = useCallback(async (notice = "") => {
    try {
      await apiLogout();
    } catch {
      // Clear local state even if the cookie already expired
    }
    setUser(null);
    setSessionNotice(notice);
  }, []);

  const clearSessionNotice = useCallback(() => setSessionNotice(""), []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, sessionNotice, clearSessionNotice }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
