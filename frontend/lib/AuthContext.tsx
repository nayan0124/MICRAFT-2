"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "@/lib/api";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: "Admin" | "Sales Owner" | "admin" | "sales_owner" | "ADMIN" | "SALES_OWNER";
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isSalesOwner: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Restore session from localStorage on initial render
    const storedToken = localStorage.getItem("micraft_access_token") || localStorage.getItem("micraft_token");
    const storedUser = localStorage.getItem("micraft_user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem("micraft_user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(email, password);
      setToken(res.access_token);
      setUser(res.user);
      localStorage.setItem("micraft_token", res.access_token);
      localStorage.setItem("micraft_access_token", res.access_token);
      localStorage.setItem("micraft_user", JSON.stringify(res.user));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("micraft_token");
    localStorage.removeItem("micraft_access_token");
    localStorage.removeItem("micraft_user");
  };

  const isAdmin = ["Admin", "admin", "ADMIN"].includes(user?.role ?? "");
  const isSalesOwner = ["Sales Owner", "sales_owner", "SALES_OWNER"].includes(user?.role ?? "");

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        isAdmin,
        isSalesOwner,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
