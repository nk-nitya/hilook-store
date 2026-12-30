import { describe, expect, it } from "vitest";
import type { Category } from "@/lib/types";
import { withProducts } from "./category-tree";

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
