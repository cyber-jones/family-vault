"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { api } from "@/lib/api-client";

interface AuthContextValue {
  authenticated: boolean;
  familyMembers: string[];
  currentPerson: string | null;
  loading: boolean;
  login: (person: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [familyMembers, setFamilyMembers] = useState<string[]>([]);
  const [currentPerson, setCurrentPerson] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.me();
      setAuthenticated(data.authenticated);
      setFamilyMembers(data.familyMembers || []);
      setCurrentPerson(data.person);
    } catch {
      setAuthenticated(false);
      setCurrentPerson(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (person: string, password: string) => {
    await api.login(person, password);
    await refresh();
  };

  const logout = async () => {
    await api.logout();
    setAuthenticated(false);
    setCurrentPerson(null);
  };

  return (
    <AuthContext.Provider
      value={{ authenticated, familyMembers, currentPerson, loading, login, logout }}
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
