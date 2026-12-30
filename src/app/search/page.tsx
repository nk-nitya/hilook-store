import type { Metadata } from "next";
import { Filters } from "@/components/filters";
import { ProductGrid } from "@/components/product-card";
import { getShopCategories, listProducts } from "@/lib/catalog";
import { buildCategoryTree, categoryAndChildrenIds } from "@/lib/category-tree";
import { num, str } from "@/lib/params";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const categories = await getShopCategories();
  const q = str(sp.q);
  const categorySlug = str(sp.category);
  const category = categories.find((c) => c.slug === categorySlug);

  const products = await listProducts({
    q,
    categoryIds: category ? categoryAndChildrenIds(categories, category.id) : undefined,
    min: num(sp.min),
    max: num(sp.max),
    sort: str(sp.sort),
    inStock: str(sp.instock) === "1",
  });

  return (
    <div>
      <h1 className="mb-4 font-display text-3xl">{q ? `Results for “${q}”` : "All products"}</h1>
      <Filters
        action="/search"
        categories={buildCategoryTree(categories).flatMap((c) => [c, ...c.children.map((s) => ({ ...s, name: `\u00a0\u00a0· ${s.name}` }))])}
        values={{ q, category: categorySlug, min: str(sp.min), max: str(sp.max), sort: str(sp.sort), instock: str(sp.instock) }}
      />
      <ProductGrid products={products} />
    </div>
  );
}
