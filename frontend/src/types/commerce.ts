import { LargeNumberLike } from "crypto";

export type UserRole = "USER" | "ADMIN";

export interface AuthUser {
  id: number;
  loginId: string;
  name: string;
  email: string | null;
  role: UserRole;
  createdAt?: string;
}

export interface CartProduct {
  id: number;
  title: string;
  price: number;
  stock: number;
  categoryId?: number;
}

export interface CartItem {
  id: number;
  quantity: number;
  product: CartProduct;
}

export interface CartSummary {
  totalQuantity: number;
  totalAmount: number;
}

export interface CartResponse {
  items: CartItem[];
  summary: CartSummary;
}

export interface RestockRequestItem {
  id: number;
  productId: number;
  createAt: string;
  product: CartProduct;
}

export type AddCartResult =
  | { kind: "ADDED"; cartItem: CartItem }
  | {
      kind: "RESTOCK_REQUESTED";
      availableStock: number;
      restockRequest: RestockRequestItem;
    };
