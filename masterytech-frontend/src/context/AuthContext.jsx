import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user;

  async function login(email, password) {
    const res = await api.post("/api/auth/login", {
      email,
      password,
    });

    localStorage.setItem("accessToken", res.data.accessToken);
    setUser(res.data.user);
  }

  async function register(email, password) {
    const res = await api.post("/api/auth/register", {
      email,
      password,
    });

    localStorage.setItem("accessToken", res.data.accessToken);
    setUser(res.data.user);
  }

  async function logout() {
    await api.post("/api/auth/logout");
    localStorage.removeItem("accessToken");
    setUser(null);
  }

  useEffect(() => {
    async function checkSession() {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get("/api/auth/me");
        setUser(res.data.user);
      } catch {
        localStorage.removeItem("accessToken");
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, isAuthenticated, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
