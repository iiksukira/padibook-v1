// src/context/AuthProvider.tsx
import { useState, useEffect } from "react";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const savedToken = localStorage.getItem("token");
      const savedRole = localStorage.getItem("role");

      if (savedToken) setToken(savedToken);
      if (savedRole) setRole(savedRole.toLowerCase());
    });
  }, []);

  const login = (newToken: string, newRole: string) => {
    setToken(newToken);
    setRole(newRole);
    localStorage.setItem("token", newToken);
    localStorage.setItem("role", newRole);
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  };

  return (
    <AuthContext.Provider value={{ token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
