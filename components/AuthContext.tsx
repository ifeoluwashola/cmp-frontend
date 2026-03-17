"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";

interface User {
  id: string;
  email: string;
  organizationName?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (organizationName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Read JWT from localStorage on initial load
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch(e) {
        setUser({ id: "1", email: "user@example.com" });
      }
    } else if (storedToken) {
      setToken(storedToken);
      setUser({ id: "1", email: "user@example.com" });
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const data = await fetchApi("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (data.token) {
      const userData = {
        id: data.user?.id || "1",
        email: data.user?.email || email,
        organizationName: data.organization?.name
      };
      
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(userData));
      
      setToken(data.token);
      setUser(userData);
    }
  };

  const register = async (organizationName: string, email: string, password: string) => {
    const data = await fetchApi("/register", {
      method: "POST",
      body: JSON.stringify({ 
        organization_name: organizationName, 
        email, 
        password 
      }),
    });

    // If API auto-logs in the user after registration
    if (data.token) {
      const userData = {
        id: data.user?.id || "1",
        email: data.user?.email || email,
        organizationName: data.organization?.name
      };
      
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(userData));
      
      setToken(data.token);
      setUser(userData);
    } else {
      // If API requires a login after registration
      await login(email, password);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
