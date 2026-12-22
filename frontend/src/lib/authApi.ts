import type { AuthUser } from "@/types/commerce";
import { apiRequest } from "./http";

export const authApi = {
  me: () => apiRequest<{ user: AuthUser }>("/api/auth/me"),
  login: (payload: { loginId: string; password: string }) =>
    apiRequest<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload: {
    loginId: string;
    password: string;
    name: string;
    email?: string;
  }) =>
    apiRequest<{ user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    apiRequest<{ ok: boolean }>("/api/auth/logout", {
      method: "POST",
    }),
};
