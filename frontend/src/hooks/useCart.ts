"use client";

import { useCallback, useEffect, useState } from "react";
import { cartApi } from "@/lib/cartApi";
import { ApiError } from "@/lib/http";
import type {
  CartItem,
  CartSummary,
  RestockRequestItem,
} from "@/types/commerce";

const EMPTY_SUMMARY: CartSummary = { totalQuantity: 0, totalAmount: 0 };

export function useCart(enabled: boolean) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [summary, setSummary] = useState<CartSummary>(EMPTY_SUMMARY);
  const [restocks, setRestocks] = useState<RestockRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const syncCart = useCallback(async () => {
    const cartData = await cartApi.getCart();
    setItems(cartData.items);
    setSummary(cartData.summary);
  }, []);

  const syncRestocks = useCallback(async () => {
    const restockDate = await cartApi.listRestocks();
    setRestocks(restockDate.items);
  }, []);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
      setRestocks([]);
      return;
    }
    setLoading(true);
    try {
      await Promise.all([syncCart(), syncRestocks()]);
    } finally {
      setLoading(false);
    }
  }, [enabled, syncCart, syncRestocks]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addItem = useCallback(
    async (productId: number, quantity = 1) => {
      try {
        const result = await cartApi.addOrRequestRestock(productId, quantity);
        if (result.kind === "ADDED") {
          await syncCart();
          setFeedback("장바구니에 담았습니다.");
        } else {
          await syncRestocks();
          setFeedback(
            `품절(재고 ${result.availableStock}개)로 재입고 신청이 접수됐어요.`,
          );
        }
        return result;
      } catch (err) {
        if (err instanceof ApiError) {
          setFeedback(
            err.status === 401 ? "로그인이 필요합니다." : err.message,
          );
        } else {
          setFeedback("처리 중 오류가 발생했습니다.");
        }
        throw err;
      }
    },
    [syncCart, syncRestocks],
  );

  const changeQuantity = useCallback(
    async (itemId: number, quantity: number) => {
      try {
        await cartApi.updateQuantity(itemId, quantity);
        await syncCart();
      } catch (err) {
        if (err instanceof ApiError) setFeedback(err.message);
        throw err;
      }
    },
    [syncCart],
  );

  const deleteItem = useCallback(
    async (itemId: number) => {
      await cartApi.removeItem(itemId);
      await syncCart();
    },
    [syncCart],
  );

  const cancelRestock = useCallback(async (productId: number) => {
    await cartApi.cancelRestock(productId);
    setRestocks((prev) => prev.filter((r) => r.productId !== productId));
  }, []);
  return {
    items,
    summary,
    restocks,
    loading,
    feedback,
    clearFeedback: () => setFeedback(null),
    refresh,
    addItem,
    changeQuantity,
    deleteItem,
    cancelRestock,
  };
}
