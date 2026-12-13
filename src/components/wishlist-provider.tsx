"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { WishlistItem } from "@/lib/types";

// The wishlist is saved in the browser, like the cart, so shoppers can
// save items without logging in.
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
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved list once after mount
      if (Array.isArray(saved)) setItems(saved.slice(0, 200));
    } catch {
      // ignore a broken saved list
    }
    setReady(true);
  }, []);

  // Products open in a new tab, so keep every open tab in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      try {
        const saved = JSON.parse(e.newValue ?? "[]");
        if (Array.isArray(saved)) setItems(saved.slice(0, 200));
      } catch {
        // ignore
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const has = useCallback((id: string) => items.some((i) => i.productId === id), [items]);
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.productId !== id)), []);
  const toggle = useCallback(
    (item: WishlistItem) =>
      setItems((prev) =>
        prev.some((i) => i.productId === item.productId)
          ? prev.filter((i) => i.productId !== item.productId)
          : [item, ...prev],
      ),
    [],
  );

  const value = useMemo(() => ({ items, ready, has, toggle, remove }), [items, ready, has, toggle, remove]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
