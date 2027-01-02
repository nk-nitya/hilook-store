import { requireAdmin } from "@/lib/auth";
import { buildCategoryTree } from "@/lib/category-tree";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";
import { GstForm, type GstRow } from "./gst-form";

export default async function GstPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: categories }, { data: products }, { error: notReady }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("products").select("category_id").eq("is_active", true),
    supabase.from("categories").select("hsn_code").limit(1),
  ]);
  const row = (c: Category, isSub: boolean): GstRow => ({
    id: c.id,
    name: c.name,
    isSub,
    products: (products ?? []).filter((p) => p.category_id === c.id).length,
    hsn: c.hsn_code ?? "",
    rate: c.gst_rate == null ? "" : String(c.gst_rate),
  });
  const rows = buildCategoryTree((categories ?? []) as Category[]).flatMap((c) => [row(c, false), ...c.children.map((s) => row(s, true))]);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">GST</h1>
      <p className="max-w-2xl text-sm text-muted">
        Type the HSN code and GST rate your CA gives you, then press Save. A sub-category left empty uses its main category&apos;s. If one
        product is different, set it on that product&apos;s page. Until an item has both, its orders get no invoice.
      </p>
      {notReady ? (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Run 0008_gst_invoices.sql in the Supabase SQL Editor first, then reload this page.</p>
      ) : (
        <GstForm rows={rows} />
      )}
    </div>
  );
}
