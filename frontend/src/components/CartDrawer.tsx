"use client";

import { BellRing, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import type {
  CartItem,
  CartSummary,
  RestockRequestItem,
} from "@/types/commerce";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  summary: CartSummary;
  restocks: RestockRequestItem[];
  feedback: string | null;
  onChangeQuantity: (itemId: number, quantity: number) => Promise<void>;
  onDeleteItem: (itemId: number) => Promise<void>;
  onCancelRestock: (productId: number) => Promise<void>;
}

export function CartDrawer({
  open,
  onClose,
  items,
  summary,
  restocks,
  feedback,
  onChangeQuantity,
  onDeleteItem,
  onCancelRestock,
}: CartDrawerProps) {
  if (!open) return null;
  return (
    <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l bg-white p-5 shadow-xl">
      <div className="flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-2 font-semibold">
          <ShoppingCart className="h-5 w-5" />
          <span>장바구니 ({summary.totalQuantity})</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="p-1"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {feedback && (
        <div className="mt-3 rounded border bg-slate-50 px-3 py-2 text-sm text-slate-800">
          {feedback}
        </div>
      )}

      <div className="mt-4 flex-1 space-y-6 overflow-y-auto">
        <section className="space-y-3">
          <h3 className="text-sm font-medium text-slate-600">담긴 상품</h3>
          {items.length === 0 ? (
            <p className="text-sm text-slate-400">장바구니가 비어 있어요.</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">{item.product.title}</p>
                  <p className="text-slate-500">
                    {(item.product.price * item.quantity).toLocaleString()}원
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void onChangeQuantity(item.id, item.quantity - 1)
                    }
                    className="rounded border p-1"
                    aria-label="수량 감소"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center">{item.quantity}</span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.product.stock}
                    onClick={() =>
                      void onChangeQuantity(item.id, item.quantity + 1)
                    }
                    className="rounded border p-1 disabled:opacity-40"
                    aria-label="수량 증가"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteItem(item.id)}
                    className="ml-1 rounded border p-1 text-red-600"
                    aria-label="삭제"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="space-y-2 border-t pt-4">
          <div className="flex items-center gap-1.5 text-sm font-medium text-amber-700">
            <BellRing className="h-4 w-4" />
            <span>재입고 신청 ({restocks.length})</span>
          </div>
          {restocks.map((req) => (
            <div
              key={req.id}
              className="flex items-center justify-between rounded border border-amber-200 bg-amber-50/50 px-3 py-2 text-sm"
            >
              <span>{req.product.title}</span>
              <button
                type="button"
                onClick={() => void onCancelRestock(req.productId)}
                className="text-xs text-slate-600 underline"
              >
                취소
              </button>
            </div>
          ))}
        </section>
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between font-semibold">
          <span>합계</span>
          <span>{summary.totalAmount.toLocaleString()}원</span>
        </div>
      </div>
    </aside>
  );
}
