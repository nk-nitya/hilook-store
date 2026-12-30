import { describe, expect, it } from "vitest";
import type { Category } from "@/lib/types";
import { withoutProducts, withProducts } from "./category-tree";

const cat = (id: string, parent_id: string | null = null) => ({ id, parent_id, slug: id, name: id, sort_order: 0 }) as Category;
const all = [cat("jewellery"), cat("earrings", "jewellery"), cat("rings", "jewellery"), cat("sarees"), cat("crochet"), cat("toys", "crochet")];

describe("withProducts", () => {
  it("keeps categories with products, and their parents", () => {
    expect(withProducts(all, new Set(["earrings", "sarees", null])).map((c) => c.id)).toEqual(["jewellery", "earrings", "sarees"]);
  });
  it("keeps everything when there are no products", () => {
    expect(withProducts(all, new Set())).toEqual(all);
  });
});

describe("withoutProducts", () => {
  it("lists empty main categories with their sub-categories, not empty corners of a stocked one", () => {
    expect(withoutProducts(all, new Set(["earrings", "sarees"])).map((c) => c.id)).toEqual(["crochet", "toys"]);
  });
  it("never announces cosmetics", () => {
    const more = [...all, cat("accessories"), cat("cosmetics", "accessories"), cat("scarves", "accessories")];
    expect(withoutProducts(more, new Set(["earrings", "sarees", "toys"])).map((c) => c.id)).toEqual(["accessories", "scarves"]);
  });
  it("is empty when there are no products at all", () => {
    expect(withoutProducts(all, new Set())).toEqual([]);
  });
});
