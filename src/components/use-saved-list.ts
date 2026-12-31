"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { listKey } from "@/lib/saved-lists";
import { createClient } from "@/lib/supabase/client";

function read<T>(key: string): T[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // ignore a broken saved list
  }
}

/**
 * A list kept in the browser (cart, wishlist), one per account. Two people who
 * log in on the same device never see each other's items. What a visitor picks
 * before logging in moves to their account when they log in.
 *
 * `merge` must be a function defined outside the component.
 */
export function useSavedList<T>(base: string, merge: (own: T[], extra: T[]) => T[]) {
  const pathname = usePathname();
  // The owner travels with the items, so a list is never saved under the wrong
  // account. null = not known yet, "" = not logged in.
  const [state, setState] = useState<{ owner: string | null; items: T[] }>({ owner: null, items: [] });
  const { owner, items } = state;

  useEffect(() => {
    let alive = true;
    const switchTo = (next: string) => {
      if (!alive) return;
      const guestKey = listKey(base, "");
      const guest = next ? read<T>(guestKey) : [];
      if (guest.length > 0) {
        localStorage.setItem(listKey(base, next), JSON.stringify(merge(read<T>(listKey(base, next)), guest)));
        localStorage.removeItem(guestKey);
      }
      setState((prev) => {
        if (prev.owner === next && guest.length === 0) return prev;
        const saved = read<T>(listKey(base, next));
        // Keep anything added in the moment before we knew who is shopping.
        return { owner: next, items: prev.owner === null ? merge(saved, prev.items) : saved };
      });
    };
    const supabase = createClient();
    const check = () => {
      supabase.auth
        .getSession()
        .then(({ data }) => switchTo(data.session?.user.id ?? ""))
        .catch(() => switchTo(""));
    };
    const onLogOut = () => switchTo("");
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    check();
    window.addEventListener("hl-account", onLogOut);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      window.removeEventListener("hl-account", onLogOut);
      document.removeEventListener("visibilitychange", onVisible);
    };
    // re-check after each page change: logging in or out happens on the server
  }, [base, merge, pathname]);

  // Products open in a new tab, so keep every open tab in step.
  useEffect(() => {
    if (owner === null) return;
    const key = listKey(base, owner);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) setState((prev) => (prev.owner === owner ? { owner, items: read<T>(key) } : prev));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [base, owner]);

  useEffect(() => {
    if (owner !== null) localStorage.setItem(listKey(base, owner), JSON.stringify(items));
  }, [base, owner, items]);

  const setItems = useCallback((change: (prev: T[]) => T[]) => setState((prev) => ({ ...prev, items: change(prev.items) })), []);

  return { items, ready: owner !== null, setItems };
}
