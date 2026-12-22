"use client";

import { useState } from "react";
import { BellRing, Check, ShoppingCart } from "lucide-react";
import type { AddCartResult, CartProduct } from "@/types/commerce";

interface ProductCardProps {
  product: CartProduct;
  disabled?: boolean;
  onAdd: (productId: number, quantity?: number) => Promise<AddCartResult>;
}

export function ProductCard({ product, disabled, onAdd }: ProductCardProps) {
  const [submitting, setSubmitting] = useState(false);
  const [lastState, setLastState] = useState<
    "IDLE" | "ADDED" | "RESTOCK_REQUESTED"
  >("IDLE");
  const isOutOfStock = product.stock <= 0;
  const handleClick = async () => {
    setSubmitting(true);
    try {
      const result = await onAdd(product.id, 1);
      setLastState(result.kind);
    } catch (err) {
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <article className="flex flex-col justify-between rounded-lg border bg-white p-4 shadow-sm">
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900">{product.title}</h3>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
              isOutOfStock
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {isOutOfStock ? "품절" : `재고 ${product.stock}개`}
          </span>
        </div>
        <p className="text-base font-bold text-slate-800">
          {product.price.toLocaleString()}원
        </p>
      </div>

      <button
        type="button"
        disabled={disabled || submitting}
        onClick={() => void handleClick()}
        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition disabled:opacity-50 ${
          isOutOfStock
            ? "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            : "bg-slate-900 text-white hover:bg-slate-800"
        }`}
      >
        {lastState === "ADDED" && !isOutOfStock ? (
          <>
            <Check className="h-4 w-4" />
            <span>담김 (추가 담기)</span>
          </>
        ) : isOutOfStock ? (
          <>
            <BellRing className="h-4 w-4" />
            <span>
              {lastState === "RESTOCK_REQUESTED"
                ? "재입고 신청됨"
                : "재입고 신청"}
            </span>
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" />
            <span>장바구니 담기</span>
          </>
        )}
      </button>
    </article>
  );
}
