"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { fetchApi, getProfile, logoutApi } from "@/lib/api";

interface User {
  id: string;
  email: string;
  organizationId: string;
  organizationName?: string;
  isPlatformOwner?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (organizationName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = async () => {
    try {
      await logoutApi();
    } catch (e) {
      console.error("Logout failed:", e);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Cookies are sent automatically with this request
        const data = await getProfile();
        const userData: User = {
          id: data.user.id,
          email: data.user.email,
          organizationId: data.organization.id,
          organizationName: data.organization.name,
          isPlatformOwner: data.organization.is_platform_owner
        };
        
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
      } catch (err: any) {
        // If we get an error, the session is likely invalid
        setUser(null);
        localStorage.removeItem("user");
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const data = await fetchApi("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const userData: User = {
      id: data.user?.id,
      email: data.user?.email || email,
      organizationId: data.organization?.id,
      organizationName: data.organization?.name,
      isPlatformOwner: data.organization?.is_platform_owner
    };
    
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    return userData;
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

    // If API requires a login after registration
    await login(email, password);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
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
