"use client";

import { useState } from "react";
import { BellRing, ShoppingCart } from "lucide-react";
import { AuthPanel } from "@/components/AuthPanel";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductCard } from "@/components/ProductCard";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import type { CartProduct } from "@/types/commerce";

const SAMPLE_PRODUCTS: CartProduct[] = [
  {
    id: 1,
    title: "키보드 스위치 세트",
    price: 32000,
    stock: 5,
  },
  {
    id: 2,
    title: "한정판 장패드",
    price: 24000,
    stock: 0,
  },
  {
    id: 3,
    title: "알루미늄 키캡 풀러",
    price: 12000,
    stock: 2,
  },
];

export default function HomePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const auth = useAuth();
  const cart = useCart(auth.isAuthenticated);

  const handleAdd = async (productId: number, quantity = 1) => {
    const result = await cart.addItem(productId, quantity);
    setDrawerOpen(true);
    return result;
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buy & Sell Cart</h1>
          <p className="text-sm text-slate-500">
            세션 쿠키 기반 장바구니 & 재입고 신청
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AuthPanel
            user={auth.user}
            checking={auth.checking}
            onAuthenticated={async () => {
              await auth.refreshMe();
              await cart.refresh();
            }}
            onLogout={async () => {
              try {
                await auth.logout();
                await cart.refresh();
              } catch (err) {
                console.error(err);
              }
            }}
          />

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{cart.summary.totalQuantity}</span>
            {cart.restocks.length > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                <BellRing className="h-3 w-3" />
                {cart.restocks.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {cart.feedback && (
        <div className="mt-4 flex items-center justify-between rounded-md border bg-slate-50 px-4 py-2.5 text-sm text-slate-800">
          <span>{cart.feedback}</span>
          <button
            type="button"
            onClick={cart.clearFeedback}
            className="text-xs underline"
          >
            닫기
          </button>
        </div>
      )}

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_PRODUCTS.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            disabled={!auth.isAuthenticated}
            onAdd={handleAdd}
          />
        ))}
      </section>

      <CartDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={cart.items}
        summary={cart.summary}
        restocks={cart.restocks}
        feedback={cart.feedback}
        onChangeQuantity={cart.changeQuantity}
        onDeleteItem={cart.deleteItem}
        onCancelRestock={cart.cancelRestock}
      />
    </main>
  );
}
