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
