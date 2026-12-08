import Link from "next/link";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { getCategories, listProducts } from "@/lib/catalog";

export default async function HomePage() {
  const [categories, featured, latest] = await Promise.all([
    getCategories(),
    listProducts({ featured: true, limit: 8 }),
    listProducts({ limit: 8 }),
  ]);

  return (
    <div className="space-y-14">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-100 via-brand-50 to-amber-50 px-6 py-14 text-center sm:py-20">
        <p className="text-sm font-semibold tracking-widest text-brand-600 uppercase">Handpicked across India</p>
        <h1 className="mx-auto mt-3 max-w-2xl font-serif text-3xl leading-tight sm:text-5xl">
          Sarees, jewellery and handmade treasures for your home
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted">
          Pay securely with UPI, cards or netbanking, or choose cash on delivery.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/category/sarees" className="btn">Shop sarees</Link>
          <Link href="/search" className="btn-outline">Browse all</Link>
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-serif text-2xl">Shop by category</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group text-center">
              <div className="aspect-square overflow-hidden rounded-full bg-stone-100">
                <ProductImage src={c.image_url} alt={c.name} className="h-full w-full transition group-hover:scale-105" />
              </div>
              <p className="mt-2 text-xs font-medium sm:text-sm">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section>
          <h2 className="mb-4 font-serif text-2xl">Bestsellers</h2>
          <ProductGrid products={featured} />
        </section>
      )}

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-serif text-2xl">New arrivals</h2>
          <Link href="/search" className="text-sm text-brand-700 hover:underline">View all</Link>
        </div>
        <ProductGrid products={latest} />
      </section>
    </div>
  );
}
