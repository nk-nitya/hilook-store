import "server-only";
import { cache } from "react";
import { categoryAndChildrenIds, withoutProducts, withProducts } from "@/lib/category-tree";
import { CATEGORY_PICKS } from "@/lib/showcase";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, ProductFull, ProductWithImages } from "@/lib/types";

const CARD_FIELDS = "*, product_images(id, url, alt, sort_order)";

// Every read here is public catalogue data, served from the data cache
// (see lib/supabase/public.ts). cache() also shares one result per render.
export const getCategories = cache(async (): Promise<Category[]> => {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("categories").select("*").order("sort_order");
  if (error) console.error("getCategories", error.message);
  return (data ?? []) as Category[];
});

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
  // search terms are endless, so they are not worth caching
  const supabase = createPublicClient({ fresh: Boolean(opts.q) });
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

export const getProductBySlug = cache(async (slug: string): Promise<ProductFull | null> => {
  const supabase = createPublicClient();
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
});

/** Slugs of all products on sale, used to build product pages ahead of time. */
export async function listProductSlugs(): Promise<string[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("products").select("slug").eq("is_active", true).limit(1000);
  if (error) console.error("listProductSlugs", error.message);
  return (data ?? []).map((r: { slug: string }) => r.slug);
}

function sortImages<T extends ProductWithImages>(rows: T[]): T[] {
  for (const r of rows) r.product_images?.sort((a, b) => a.sort_order - b.sort_order);
  return rows;
}

/** Pictures drawn for the sample catalogue live here; uploaded photos do not. */
export const isIllustration = (url: string | null | undefined) => !!url && url.startsWith("/catalogue/");

type ProductRow = { category_id: string | null; product_images: { url: string; sort_order: number }[] };
type ImageRow = { category_id: string | null; url: string };

/** Category and pictures of every active product, featured and newest first. */
const getActiveProducts = cache(async (): Promise<ProductRow[]> => {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("category_id, product_images(url, sort_order)")
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) console.error("getActiveProducts", error.message);
  return (data ?? []) as ProductRow[];
});

/** First picture of every active product. */
const getProductCovers = cache(async (): Promise<ImageRow[]> =>
  (await getActiveProducts()).flatMap((r) => {
    const first = [...(r.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0];
    return first ? [{ category_id: r.category_id, url: first.url }] : [];
  }),
);

/**
 * Categories with something to buy, for menus and the home page. An empty
 * category is shown as "coming soon" (getSoonCategories) until its first product.
 */
export const getShopCategories = cache(async (): Promise<Category[]> => {
  const [categories, products] = await Promise.all([getCategories(), getActiveProducts()]);
  return withProducts(categories, new Set(products.map((p) => p.category_id)));
});

/** Main categories with nothing to buy yet, and their sub-categories. */
export const getSoonCategories = cache(async (): Promise<Category[]> => {
  const [categories, products] = await Promise.all([getCategories(), getActiveProducts()]);
  return withoutProducts(categories, new Set(products.map((p) => p.category_id)));
});

/** Which of these pictures belong to a product that is in the shop now. */
export async function inShopPhotos(urls: string[]): Promise<string[]> {
  const live = new Set((await getActiveProducts()).flatMap((p) => p.product_images.map((i) => i.url)));
  return urls.filter((u) => live.has(u));
}

/**
 * Picture for each category. Once you upload real product photos, they are
 * used automatically instead of the sample illustrations. A picture you set
 * yourself in Admin > Categories (one that is not a sample) always wins.
 */
export async function getCategoryCovers(categories: Category[]): Promise<Record<string, string | null>> {
  const covers = await getProductCovers();
  const picks = new Set(await inShopPhotos(Object.values(CATEGORY_PICKS).map((p) => p.url)));
  const out: Record<string, string | null> = {};
  for (const c of categories) {
    if (c.image_url && !isIllustration(c.image_url)) {
      out[c.id] = c.image_url;
      continue;
    }
    const pick = CATEGORY_PICKS[c.slug]?.url;
    if (pick && picks.has(pick)) {
      out[c.id] = pick;
      continue;
    }
    const ids = new Set(categoryAndChildrenIds(categories, c.id));
    const photo = covers.find((r) => r.category_id && ids.has(r.category_id) && !isIllustration(r.url));
    out[c.id] = photo?.url ?? c.image_url;
  }
  return out;
}

/** Up to `count` product pictures for a category, real photos first. */
export async function getCategoryPhotos(categories: Category[], slug: string, count: number): Promise<string[]> {
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return [];
  const ids = new Set(categoryAndChildrenIds(categories, cat.id));
  const rows = (await getProductCovers()).filter((r) => r.category_id && ids.has(r.category_id));
  return [...rows.filter((r) => !isIllustration(r.url)), ...rows.filter((r) => isIllustration(r.url))].slice(0, count).map((r) => r.url);
}

/** The same categories, with each picture swapped for its best cover. */
export async function withCovers(categories: Category[]): Promise<Category[]> {
  const covers = await getCategoryCovers(categories);
  return categories.map((c) => ({ ...c, image_url: covers[c.id] ?? c.image_url }));
}
