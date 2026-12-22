import { createContext, useContext, useEffect, useState } from "react";
import api, { clearCache } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [hasWallet, setHasWallet] = useState(true);
  const [loading, setLoading] = useState(true);

  const checkSession = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [userRes, walletRes] = await Promise.all([
        api.get("/user"),
        api.get("/wallets", { params: { per_page: 100 } }),
      ]);
      setUser(userRes.data.data || userRes.data);
      const wallets =
        walletRes.data.data?.items ||
        (Array.isArray(walletRes.data.data) ? walletRes.data.data : []);
      setHasWallet(wallets.length > 0);
    } catch (error) {
      if (error.response?.status === 401) localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const login = async (email, password) => {
    clearCache();
    const res = await api.post("/login", { email, password });
    const token = res.data.token || res.data.data?.token;
    localStorage.setItem("token", token);
    await checkSession();
  };

  const register = async (
    name,
    email,
    password,
    password_confirmation,
    initial_balance = 0,
  ) => {
    clearCache();
    const res = await api.post("/register", {
      name,
      email,
      password,
      password_confirmation,
      initial_balance: Number(initial_balance) || 0,
    });
    const token = res.data.token || res.data.data?.token;
    localStorage.setItem("token", token);
    await checkSession();
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } finally {
      localStorage.removeItem("token");
      clearCache();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        hasWallet,
        setHasWallet,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
