"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { api } from "@/lib/api-client";

interface AuthContextValue {
  authenticated: boolean;
  familyMembers: string[];
  currentPerson: string | null;
  selectPerson: (name: string) => void;
  loading: boolean;
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [familyMembers, setFamilyMembers] = useState<string[]>([]);
  const [currentPerson, setCurrentPerson] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCurrentPerson(localStorage.getItem("fv-person"));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await api.me();
      setAuthenticated(data.authenticated);
      setFamilyMembers(data.familyMembers || []);
      setCurrentPerson((prev) => {
        if (prev && data.familyMembers && !data.familyMembers.includes(prev)) {
          localStorage.removeItem("fv-person");
          return null;
        }
        return prev;
      });
    } catch {
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (password: string) => {
    await api.login(password);
    await refresh();
  };

  const logout = async () => {
    await api.logout();
    setAuthenticated(false);
    setCurrentPerson(null);
    localStorage.removeItem("fv-person");
  };

  const selectPerson = (name: string) => {
    setCurrentPerson(name);
    localStorage.setItem("fv-person", name);
  };

  return (
    <AuthContext.Provider
      value={{ authenticated, familyMembers, currentPerson, selectPerson, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
