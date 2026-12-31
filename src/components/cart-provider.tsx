"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useSavedList } from "@/components/use-saved-list";
import { mergeCart } from "@/lib/saved-lists";
import type { CartLine } from "@/lib/types";

const KEY = "hilook-cart-v1";

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  subtotalPaise: number;
  add: (line: CartLine) => void;
  setQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  remove: (productId: string, variantId: string | null) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const same = (l: CartLine, productId: string, variantId: string | null) =>
  l.productId === productId && l.variantId === variantId;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { items: lines, ready, setItems: setLines } = useSavedList<CartLine>(KEY, mergeCart);

  const add = useCallback((line: CartLine) => {
    setLines((prev) => {
      const existing = prev.find((l) => same(l, line.productId, line.variantId));
      if (existing) {
        return prev.map((l) =>
          same(l, line.productId, line.variantId)
            ? { ...l, quantity: Math.min(20, l.quantity + line.quantity) }
            : l,
        );
      }
      return [...prev, line];
    });
  }, [setLines]);

  const setQuantity = useCallback((productId: string, variantId: string | null, quantity: number) => {
    setLines((prev) =>
      prev.map((l) => (same(l, productId, variantId) ? { ...l, quantity: Math.max(1, Math.min(20, quantity)) } : l)),
    );
  }, [setLines]);

  const remove = useCallback((productId: string, variantId: string | null) => {
    setLines((prev) => prev.filter((l) => !same(l, productId, variantId)));
  }, [setLines]);

  const clear = useCallback(() => setLines(() => []), [setLines]);

  const value = useMemo(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      subtotalPaise: lines.reduce((s, l) => s + l.pricePaise * l.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
    }),
    [lines, ready, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
