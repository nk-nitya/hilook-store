"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useSavedList } from "@/components/use-saved-list";
import { mergeWishlist } from "@/lib/saved-lists";
import type { WishlistItem } from "@/lib/types";

// The wishlist is saved in the browser, like the cart, so shoppers can
// save items without logging in. Each account has its own list.
const KEY = "hilook-wishlist-v1";

type WishlistValue = {
  items: WishlistItem[];
  ready: boolean;
  has: (productId: string) => boolean;
  toggle: (item: WishlistItem) => void;
  remove: (productId: string) => void;
};

const WishlistContext = createContext<WishlistValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { items, ready, setItems } = useSavedList<WishlistItem>(KEY, mergeWishlist);

  const has = useCallback((id: string) => items.some((i) => i.productId === id), [items]);
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.productId !== id)), [setItems]);
  const toggle = useCallback(
    (item: WishlistItem) =>
      setItems((prev) =>
        prev.some((i) => i.productId === item.productId)
          ? prev.filter((i) => i.productId !== item.productId)
          : [item, ...prev],
      ),
    [setItems],
  );

  const value = useMemo(() => ({ items, ready, has, toggle, remove }), [items, ready, has, toggle, remove]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
