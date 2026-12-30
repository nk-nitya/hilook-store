import type { Category, CategoryNode } from "@/lib/types";

/** Groups a flat category list into top-level categories with their sub-categories. */
export function buildCategoryTree(categories: Category[]): CategoryNode[] {
  const ids = new Set(categories.map((c) => c.id));
  const top = categories.filter((c) => !c.parent_id || !ids.has(c.parent_id));
  return top.map((c) => ({
    ...c,
    children: categories.filter((x) => x.parent_id === c.id).sort((a, b) => a.sort_order - b.sort_order),
  }));
}

/** The ids of a category and all of its sub-categories. */
export function categoryAndChildrenIds(categories: Category[], id: string): string[] {
  const out = [id];
  for (let i = 0; i < out.length; i++) {
    for (const c of categories) if (c.parent_id === out[i] && !out.includes(c.id)) out.push(c.id);
  }
  return out;
}

/**
 * Keeps the categories that have a product in them or below them. With no
 * products at all (a new shop, or a failed read) every category is kept.
 */
export function withProducts(categories: Category[], productCategoryIds: Set<string | null>): Category[] {
  const kept = categories.filter((c) => categoryAndChildrenIds(categories, c.id).some((id) => productCategoryIds.has(id)));
  return kept.length ? kept : categories;
}

/** Never shown as "coming soon": the shop has decided not to sell these. */
const NOT_PLANNED = new Set(["cosmetics"]);

/**
 * Main categories (with their sub-categories) that have nothing to buy yet,
 * shown as "coming soon". Empty for a new shop or after a failed read.
 */
export function withoutProducts(categories: Category[], productCategoryIds: Set<string | null>): Category[] {
  const stocked = new Set(withProducts(categories, productCategoryIds).map((c) => c.id));
  return categories.filter((c) => {
    if (stocked.has(c.id) || NOT_PLANNED.has(c.slug)) return false;
    const parent = categories.find((p) => p.id === c.parent_id);
    return !parent || (!stocked.has(parent.id) && !NOT_PLANNED.has(parent.slug));
  });
}
