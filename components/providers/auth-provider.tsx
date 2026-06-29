"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { authService } from "@/services/auth-service";
import type { LoginFormValues, RegisterFormValues, User } from "@/types";

interface AuthContextValue {
  user: User | null;
  hydrated: boolean;
  isAuthenticated: boolean;
  login: (values: LoginFormValues, rememberMe: boolean) => User;
  register: (values: RegisterFormValues) => User;
  updateUser: (user: User) => User;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setUser(authService.getCurrentUser());
    setHydrated(true);
  }, []);

  const login = useCallback((values: LoginFormValues, rememberMe: boolean) => {
    const nextUser = authService.login(values, rememberMe);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback((values: RegisterFormValues) => {
    const nextUser = authService.register(values);
    setUser(nextUser);
    return nextUser;
  }, []);

  const updateUser = useCallback((nextUser: User) => {
    const saved = authService.updateUser(nextUser);
    setUser(saved);
    return saved;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      hydrated,
      isAuthenticated: Boolean(user),
      login,
      register,
      updateUser,
      logout,
    }),
    [hydrated, login, logout, register, updateUser, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
