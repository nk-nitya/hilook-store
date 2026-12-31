import type { CartLine, WishlistItem } from "@/lib/types";

/** Where a list is kept in the browser. Each account has its own; visitors who are not logged in share one. */
export function listKey(base: string, userId: string): string {
  return userId ? `${base}:${userId}` : base;
}

/** Adds what was picked before logging in to the account's own cart. The same item is never doubled. */
export function mergeCart(own: CartLine[], extra: CartLine[]): CartLine[] {
  const merged = [...own];
  for (const line of extra) {
    const i = merged.findIndex((l) => l.productId === line.productId && l.variantId === line.variantId);
    if (i === -1) merged.push(line);
    else merged[i] = { ...merged[i], quantity: Math.max(merged[i].quantity, line.quantity) };
  }
  return merged;
}

export function mergeWishlist(own: WishlistItem[], extra: WishlistItem[]): WishlistItem[] {
  return [...extra.filter((e) => !own.some((o) => o.productId === e.productId)), ...own].slice(0, 200);
}
