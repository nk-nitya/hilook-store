import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Filters } from "@/components/filters";
import { ProductGrid } from "@/components/product-card";
import { getCategories, listProducts } from "@/lib/catalog";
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
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) notFound();

  const products = await listProducts({
    categoryId: category.id,
    min: num(sp.min),
    max: num(sp.max),
    sort: str(sp.sort),
    inStock: str(sp.instock) === "1",
  });

  return (
    <div>
      <h1 className="font-serif text-3xl">{category.name}</h1>
      {category.description && <p className="mt-1 mb-4 text-muted">{category.description}</p>}
      <Filters
        action={`/category/${slug}`}
        values={{ min: str(sp.min), max: str(sp.max), sort: str(sp.sort), instock: str(sp.instock) }}
      />
      <ProductGrid products={products} />
    </div>
  );
}
