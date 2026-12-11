import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Filters } from "@/components/filters";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { getCategories, listProducts, withCovers } from "@/lib/catalog";
import { categoryAndChildrenIds } from "@/lib/category-tree";
import { num, str } from "@/lib/params";

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: `${category.name} online`,
    description: category.description ?? `Buy ${category.name.toLowerCase()} online in India.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const categories = await withCovers(await getCategories());
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const parent = category.parent_id ? categories.find((c) => c.id === category.parent_id) : undefined;
  const children = categories.filter((c) => c.parent_id === category.id);
  // Sub-categories shown as chips: this category's own, or its siblings.
  const chips = children.length ? children : parent ? categories.filter((c) => c.parent_id === parent.id) : [];
  const chipParent = children.length ? category : parent;

  const products = await listProducts({
    categoryIds: categoryAndChildrenIds(categories, category.id),
    min: num(sp.min),
    max: num(sp.max),
    sort: str(sp.sort),
    inStock: str(sp.instock) === "1",
  });

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        {parent && (
          <>
            <span aria-hidden>/</span>
            <Link href={`/category/${parent.slug}`} className="hover:text-brand-700">{parent.name}</Link>
          </>
        )}
        <span aria-hidden>/</span>
        <span className="text-ink">{category.name}</span>
      </nav>

      <div className="mb-6 flex items-center gap-5 rounded-3xl bg-sand p-5 sm:p-7">
        <div className="hidden h-24 w-24 shrink-0 overflow-hidden rounded-2xl sm:block">
          <ProductImage src={category.image_url} alt="" className="h-full w-full" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">{category.name}</h1>
          {category.description && <p className="mt-1 text-muted">{category.description}</p>}
          <p className="mt-1 text-sm text-muted">{products.length} {products.length === 1 ? "product" : "products"}</p>
        </div>
      </div>

      {chips.length > 0 && chipParent && (
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
          <Link
            href={`/category/${chipParent.slug}`}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm ${chipParent.id === category.id ? "border-brand-600 bg-brand-600 text-white" : "border-stone-300 bg-white hover:border-brand-500"}`}
          >
            All {chipParent.name}
          </Link>
          {chips.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm ${c.id === category.id ? "border-brand-600 bg-brand-600 text-white" : "border-stone-300 bg-white hover:border-brand-500"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <Filters
        action={`/category/${slug}`}
        values={{ min: str(sp.min), max: str(sp.max), sort: str(sp.sort), instock: str(sp.instock) }}
      />
      <ProductGrid products={products} />
    </div>
  );
}
