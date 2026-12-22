import {
  AddCartResult,
  CartItem,
  CartResponse,
  RestockRequestItem,
} from "@/types/commerce";
import { API_BASE, apiRequest } from "./http";

export const cartApi = {
  getCart: () => apiRequest<CartResponse>("/api/cart/items"),

  addOrRequestRestock: async (
    productId: number,
    quantity = 1,
  ): Promise<AddCartResult> => {
    const res = await fetch(`${API_BASE}/api/cart/items`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 201) {
      return { kind: "ADDED", cartItem: data.cartItem as CartItem };
    }
    if (res.status === 202) {
      return {
        kind: "RESTOCK_REQUESTED",
        availableStock: Number(data.availableStock ?? 0),
        restockRequest: data.restockRequest as RestockRequestItem,
      };
    }
    const { ApiError } = await import("./http");
    throw new ApiError(
      res.status,
      data?.code ?? "CART_ADD_FAILED",
      data?.message ?? "장바구니 처리에 실패했습니다.",
    );
  },
  updateQuantity: (itemId: number, quantity: number) =>
    apiRequest<{ deleted: boolean; itemId?: number; cartItem?: CartItem }>(
      `
        /api/cart/items/${itemId}`,
      { method: "PATCH", body: JSON.stringify({ quantity }) },
    ),
  removeItem: (itemId: number) =>
    apiRequest<{ deleted: boolean; itemId: number }>(
      `/api/cart/items/${itemId}`,
      {
        method: "DELETE",
      },
    ),
  listRestocks: () =>
    apiRequest<{ items: RestockRequestItem[] }>("/api/cart/restocks"),

  cancelRestock: (productId: number) =>
    apiRequest<{ cancelled: boolean; productId: number }>(
      `/api/cart/restocks/${productId}`,
      {
        method: "DELETE",
      },
    ),
};
