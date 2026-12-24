"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { authApi } from "@/lib/authApi";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import type { AddCartResult, AuthUser } from "@/types/commerce";

interface RegisterPayload {
  loginId: string;
  password: string;
  name: string;
  email?: string;
}

interface CommerceContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  authChecking: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  login: (loginId: string, password: string) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  cart: ReturnType<typeof useCart>;
  addToCartOrRestock: (
    productId: number,
    quantity?: number,
  ) => Promise<AddCartResult>;
}

const CommerceContext = createContext<CommerceContextValue | null>(null);

export function CommerceProvider({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const auth = useAuth();
  const cart = useCart(auth.isAuthenticated);

  const refreshSession = useCallback(async () => {
    await auth.refreshMe();
    await
  });
}
