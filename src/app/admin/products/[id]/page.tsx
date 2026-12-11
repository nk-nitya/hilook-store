import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import type { ProductFull } from "@/lib/types";
import { ProductForm } from "../product-form";

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const [{ data }, categories] = await Promise.all([
    supabase.from("products").select("*, product_images(*), product_variants(*), categories(slug, name)").eq("id", id).maybeSingle(),
    getCategories(),
  ]);
  if (!data) notFound();
  const product = data as ProductFull;
  product.product_images.sort((a, b) => a.sort_order - b.sort_order);
  product.product_variants.sort((a, b) => a.sort_order - b.sort_order);
  return (
    <div>
      <h1 className="mb-4 font-display text-3xl">Edit product</h1>
      {sp.saved && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Product saved.</p>}
      <ProductForm key={product.updated_at} product={product} categories={categories} />
    </div>
  );
}
