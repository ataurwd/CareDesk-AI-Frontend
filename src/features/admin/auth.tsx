"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";

import { useResource } from "@/hooks/use-resource";
import { ApiError, apiRequest } from "@/lib/api-client";
import { useIsClient, useStoredValue } from "@/lib/browser-store";

import type { AdminUser } from "./types";

const TOKEN_KEY = "caredesk-admin-token";

type Status = "loading" | "anonymous" | "authenticated";
type Query = Record<string, string | number | boolean | undefined | null>;

interface AdminAuth {
  status: Status;
  admin: AdminUser | undefined;
  /** Set when the session check failed for a reason other than an expired token. */
  error: unknown;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  /** Authenticated request; logs out automatically on 401. */
  request: <T>(method: string, path: string, options?: { query?: Query; body?: unknown }) => Promise<T>;
}

const AdminAuthContext = createContext<AdminAuth | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const isClient = useIsClient();
  const [token, setToken] = useStoredValue("local", TOKEN_KEY);
  const me = useResource(token ? `me:${token}` : null, () =>
    apiRequest<AdminUser>("GET", "/api/admin/me", { token }),
  );

  const expired = me.error instanceof ApiError && me.error.status === 401;
  useEffect(() => {
    if (expired) setToken(null);
  }, [expired, setToken]);

  const logout = useCallback(() => setToken(null), [setToken]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await apiRequest<{ access_token: string }>("POST", "/api/admin/login", {
        body: { email, password },
      });
      setToken(result.access_token);
    },
    [setToken],
  );

  const request = useCallback(
    async <T,>(method: string, path: string, options: { query?: Query; body?: unknown } = {}) => {
      try {
        return await apiRequest<T>(method, path, { ...options, token });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) setToken(null);
        throw error;
      }
    },
    [token, setToken],
  );

  const status: Status = !isClient ? "loading" : !token ? "anonymous" : me.data ? "authenticated" : "loading";

  const value = useMemo(
    () => ({
      status,
      admin: token ? me.data : undefined,
      error: token && !expired ? me.error : undefined,
      login,
      logout,
      request,
    }),
    [status, token, me.data, me.error, expired, login, logout, request],
  );
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error("useAdmin must be used inside <AdminAuthProvider>");
  return context;
}
