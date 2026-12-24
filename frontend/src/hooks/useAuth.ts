"use client";

import { useCallback, useEffect, useState } from "react";
import { authApi } from "@/lib/authApi";
import { ApiError } from "@/lib/http";
import type { AuthUser } from "@/types/commerce";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  const refreshMe = useCallback(async () => {
    setChecking(true);
    try {
      const { user: current } = await authApi.me();
      setUser(current);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
      }
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const login = useCallback(async (loginId: string, password: string) => {
    const { user: loggedIn } = await authApi.login({ loginId, password });
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (err) {
      if (!(err instanceof ApiError)) {
        throw err;
      }
    } finally {
      setUser(null);
    }
  }, []);

  return {
    user,
    isAuthenticated: user !== null,
    checking,
    refreshMe,
    login,
    logout,
  };
}
