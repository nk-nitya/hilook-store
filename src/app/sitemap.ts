import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = env.siteUrl();
  let categories: { slug: string }[] = [];
  let products: { slug: string; updated_at: string }[] = [];
  try {
    const db = createAdminClient();
    const [c, p] = await Promise.all([
      db.from("categories").select("slug"),
      db.from("products").select("slug, updated_at").eq("is_active", true).limit(5000),
    ]);
    categories = c.data ?? [];
    products = p.data ?? [];
  } catch (e) {
    console.error("sitemap", e);
  }
  return [
    { url: site, changeFrequency: "daily", priority: 1 },
    { url: `${site}/complaints`, priority: 0.3 },
    ...["contact", "shipping", "refunds", "terms", "privacy"].map((p) => ({ url: `${site}/policies/${p}`, priority: 0.3 })),
    ...categories.map((c) => ({ url: `${site}/category/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${site}/product/${p.slug}`, lastModified: p.updated_at, priority: 0.6 })),
  ];
}
