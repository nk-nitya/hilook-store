import { describe, expect, it } from "vitest";
import type { CartLine, WishlistItem } from "@/lib/types";
import { listKey, mergeCart, mergeWishlist } from "./saved-lists";

const line = (productId: string, quantity: number, variantId: string | null = null) => ({ productId, variantId, quantity }) as CartLine;
const wish = (productId: string) => ({ productId }) as WishlistItem;

describe("saved lists", () => {
  it("keeps each account's list apart", () => {
    expect(new Set([listKey("cart", ""), listKey("cart", "a"), listKey("cart", "b")]).size).toBe(3);
  });

  it("adds a visitor's cart to the account without doubling items", () => {
    expect(mergeCart([line("p1", 1), line("p2", 3)], [line("p1", 2), line("p2", 1, "red")])).toEqual([line("p1", 2), line("p2", 3), line("p2", 1, "red")]);
  });

  it("adds a visitor's wishlist once", () => {
    expect(mergeWishlist([wish("a")], [wish("a"), wish("b")]).map((w) => w.productId)).toEqual(["b", "a"]);
  });
});
