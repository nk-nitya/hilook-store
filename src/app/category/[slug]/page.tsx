import type { Metadata } from "next";
import Link from "next/link";
import { Mandala } from "@/components/motion/mandala";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductImage } from "@/components/product-image";
import { getCategories, getShopCategories, getSoonCategories, listProducts, withCovers } from "@/lib/catalog";
import { photoPosition } from "@/lib/showcase";
import { FilteredProducts, UnfilteredProducts } from "./filtered-products";
import { SoonPage } from "./soon-page";
import { buildCategoryTree, categoryAndChildrenIds } from "@/lib/category-tree";

// Built once per category and refreshed in the background every 5 minutes
// (or at once when you change products or categories in /admin).
export const revalidate = 300;

export async function generateStaticParams() {
  try {
    return (await getCategories()).map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return {};
  if ((await getSoonCategories()).some((c) => c.slug === slug)) {
    return { title: `${category.name}, coming soon`, description: `${category.name} are on the way to Hi-Look.`, alternates: { canonical: `/category/${slug}` } };
  }
  return {
    title: `${category.name} online`,
    description: category.description ?? `Buy ${category.name.toLowerCase()} online in India.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const categories = await withCovers(await getCategories());
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const parent = category.parent_id ? categories.find((c) => c.id === category.parent_id) : undefined;
  const shop = await getShopCategories();
  const soon = await getSoonCategories();
  if (soon.some((c) => c.id === category.id)) {
    const root = soon.find((c) => c.id === category.parent_id) ?? category;
    return <SoonPage category={category} root={root} others={soon.filter((c) => c.parent_id === root.id)} shop={buildCategoryTree(shop)} />;
  }
  const children = shop.filter((c) => c.parent_id === category.id);
  // Sub-categories shown as chips: this category's own, or its siblings.
  const chips = children.length ? children : parent ? shop.filter((c) => c.parent_id === parent.id) : [];
  const chipParent = children.length ? category : parent;

  // every piece in the category; price/stock filters run in the browser
  const products = await listProducts({ categoryIds: categoryAndChildrenIds(categories, category.id), limit: 500 });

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

      <div className="relative mb-8 flex min-h-44 items-center gap-6 overflow-hidden rounded-[2rem] bg-brand-700 p-6 text-cream sm:p-10">
        <div aria-hidden className="pattern-craft absolute inset-0 opacity-20 [mask-image:linear-gradient(90deg,transparent,black_60%)]" />
        <div aria-hidden className="absolute -top-40 -right-24 w-[460px] text-gold/25"><Mandala className="w-full animate-spin-slow" /></div>
        <div className="relative z-10 flex-1">
          <p className="text-[11px] font-semibold tracking-[0.32em] text-gold-light uppercase">
            {parent ? parent.name : "The collection"}
          </p>
          <h1 className="mt-2 animate-[fade-up_.7s_var(--ease-out-soft)_both] font-display text-4xl sm:text-5xl">{category.name}</h1>
          {category.description && <p className="mt-2 max-w-xl animate-[fade-up_.7s_.1s_var(--ease-out-soft)_both] text-cream/80">{category.description}</p>}
          <p className="mt-3 text-sm text-gold-light">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>
        </div>
        <div className="relative z-10 hidden aspect-[3/4] w-28 shrink-0 overflow-hidden arch ring-1 ring-gold/50 sm:block lg:w-32">
          <ProductImage src={category.image_url} position={photoPosition(category.image_url)} alt="" className="h-full w-full animate-[kenburns_6s_ease-out_both]" />
        </div>
      </div>

      {chips.length > 0 && chipParent && (
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
          <Link
            href={`/category/${chipParent.slug}`}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition duration-300 ${chipParent.id === category.id ? "border-brand-600 bg-brand-600 text-white" : "border-sand bg-white/70 hover:-translate-y-0.5 hover:border-brand-500"}`}
          >
            All {chipParent.name}
          </Link>
          {chips.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition duration-300 ${c.id === category.id ? "border-brand-600 bg-brand-600 text-white" : "border-sand bg-white/70 hover:-translate-y-0.5 hover:border-brand-500"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <Suspense fallback={<UnfilteredProducts action={`/category/${slug}`} products={products} />}>
        <FilteredProducts action={`/category/${slug}`} products={products} />
      </Suspense>
    </div>
  );
}
