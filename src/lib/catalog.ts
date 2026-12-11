import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Category, ProductFull, ProductWithImages } from "@/lib/types";

const CARD_FIELDS = "*, product_images(id, url, alt, sort_order)";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*").order("sort_order");
  if (error) console.error("getCategories", error.message);
  return (data ?? []) as Category[];
}

export type ProductQuery = {
  categoryId?: string;
  /** Matches any of these categories (a category and its sub-categories). */
  categoryIds?: string[];
  q?: string;
  min?: number;
  max?: number;
  sort?: string;
  featured?: boolean;
  limit?: number;
  inStock?: boolean;
};

export async function listProducts(opts: ProductQuery = {}): Promise<ProductWithImages[]> {
  const supabase = await createClient();
  const base = opts.q
    ? supabase.rpc("search_products", { q: opts.q.slice(0, 80) }).select(CARD_FIELDS)
    : supabase.from("products").select(CARD_FIELDS);
  let query = base.eq("is_active", true);
  if (opts.categoryId) query = query.eq("category_id", opts.categoryId);
  if (opts.categoryIds?.length) query = query.in("category_id", opts.categoryIds);
  if (opts.min !== undefined) query = query.gte("price_paise", Math.round(opts.min * 100));
  if (opts.max !== undefined) query = query.lte("price_paise", Math.round(opts.max * 100));
  if (opts.featured) query = query.eq("is_featured", true);
  if (opts.inStock) query = query.gt("stock", 0);

  switch (opts.sort) {
    case "price-asc":
      query = query.order("price_paise", { ascending: true });
      break;
    case "price-desc":
      query = query.order("price_paise", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }
  const { data, error } = await query.limit(opts.limit ?? 60);
  if (error) console.error("listProducts", error.message);
  return sortImages((data ?? []) as ProductWithImages[]);
}

export async function getProductBySlug(slug: string): Promise<ProductFull | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, product_images(*), product_variants(*), categories(slug, name)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (!data) return null;
  const p = data as ProductFull;
  p.product_images.sort((a, b) => a.sort_order - b.sort_order);
  p.product_variants.sort((a, b) => a.sort_order - b.sort_order);
  return p;
}

function sortImages<T extends ProductWithImages>(rows: T[]): T[] {
  for (const r of rows) r.product_images?.sort((a, b) => a.sort_order - b.sort_order);
  return rows;
}
