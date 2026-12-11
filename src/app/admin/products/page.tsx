import Link from "next/link";
import { ProductImage } from "@/components/product-image";
import { requireAdmin } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { str } from "@/lib/params";
import { createClient } from "@/lib/supabase/server";
import type { ProductWithImages } from "@/lib/types";
import { ProductRowActions } from "./product-row-actions";

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = str(sp.q);
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*, product_images(url, sort_order), categories(name)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (q) query = query.ilike("name", `%${q.replace(/[%_]/g, "")}%`);
  if (str(sp.lowstock) === "1") query = query.lte("stock", 3);
  const { data } = await query;
  const products = (data ?? []) as (ProductWithImages & { categories: { name: string } | null })[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Products</h1>
        <div className="flex gap-2">
          <Link href="/admin/products/import" className="btn-outline">Upload CSV</Link>
          <Link href="/admin/products/new" className="btn">Add product</Link>
        </div>
      </div>
      <form className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search by name" className="input max-w-xs" />
        <button className="btn-outline">Search</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-muted">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {products.map((p) => {
              const img = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0];
              return (
                <tr key={p.id}>
                  <td className="p-3">
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:text-brand-700">
                      <ProductImage src={img?.url} alt="" className="h-10 w-10 rounded" />
                      <span className="font-medium">{p.name}</span>
                    </Link>
                  </td>
                  <td className="p-3">{p.categories?.name ?? "-"}</td>
                  <td className="p-3">{formatINR(p.price_paise)}</td>
                  <td className={`p-3 ${p.stock <= 3 ? "font-semibold text-red-700" : ""}`}>{p.stock}</td>
                  <td className="p-3">{p.is_active ? "Visible" : <span className="text-muted">Hidden</span>}</td>
                  <td className="p-3"><ProductRowActions id={p.id} name={p.name} active={p.is_active} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 && <p className="p-6 text-center text-muted">No products found.</p>}
      </div>
    </div>
  );
}
