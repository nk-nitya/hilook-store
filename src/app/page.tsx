import Link from "next/link";
import { HeroCarousel } from "@/components/hero-carousel";
import { HandIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { getCategories, getCategoryPhotos, listProducts, withCovers } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { env } from "@/lib/env";
import { formatINR } from "@/lib/format";
import { HERO_SLIDES } from "@/lib/hero";

export default async function HomePage() {
  const [categories, featured, latest] = await Promise.all([
    getCategories(),
    listProducts({ featured: true, limit: 8 }),
    listProducts({ limit: 8 }),
  ]);
  const tree = buildCategoryTree(await withCovers(categories));
  // Slides use your own product photos when you have uploaded them.
  const slides = await Promise.all(
    HERO_SLIDES.map(async (s) => {
      const photos = await getCategoryPhotos(categories, s.category, 3);
      const images = [0, 1, 2].map((i) => photos[i] ?? s.images[i]) as [string, string, string];
      return { ...s, images };
    }),
  );

  const promises = [
    { icon: HandIcon, title: "Handpicked", text: "Chosen from Indian artisans and makers" },
    { icon: ShieldIcon, title: "Secure payments", text: "UPI, cards and netbanking via Razorpay" },
    { icon: TruckIcon, title: "Pan-India delivery", text: `Free above ${formatINR(env.freeShippingAbovePaise())}` },
    { icon: ReturnIcon, title: "Easy help", text: "Damaged item? We replace or refund" },
  ];

  return (
    <div className="space-y-16">
      {/* full width, right under the navbar */}
      <div className="-mt-6 mx-[calc(50%-50vw)]">
        <HeroCarousel slides={slides} />
      </div>

      <section className="-mt-8 grid grid-cols-2 gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 lg:grid-cols-4">
        {promises.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Icon /></span>
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-xs text-muted">{text}</span>
            </span>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-6 text-center">
          <p className="eyebrow">Explore</p>
          <h2 className="mt-1 font-display text-3xl">Shop by category</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {tree.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group text-center">
              <div className="aspect-square overflow-hidden rounded-full bg-sand ring-1 ring-stone-200 transition group-hover:ring-4 group-hover:ring-brand-200">
                <ProductImage src={c.image_url} alt={c.name} className="h-full w-full transition duration-500 group-hover:scale-110" />
              </div>
              <p className="mt-3 text-sm font-semibold group-hover:text-brand-700">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="eyebrow">Loved by our customers</p>
              <h2 className="mt-1 font-display text-3xl">Bestsellers</h2>
            </div>
            <Link href="/search" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          <ProductGrid products={featured} />
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/category/purses" className="group relative flex min-h-64 items-end overflow-hidden rounded-3xl bg-sand p-8">
          <ProductImage src="/catalogue/zardozi-potli-bag-1.svg" alt="" className="absolute top-0 right-0 h-full w-1/2 transition duration-500 group-hover:scale-105" />
          <div className="relative max-w-[55%]">
            <p className="eyebrow text-brand-700">Festive picks</p>
            <p className="mt-1 font-display text-2xl">Potlis, clutches and handbags</p>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-700 group-hover:underline">Shop purses →</span>
          </div>
        </Link>
        <Link href="/category/accessories" className="group relative flex min-h-64 items-end overflow-hidden rounded-3xl bg-brand-100 p-8">
          <ProductImage src="/catalogue/kashmiri-embroidered-stole-2.svg" alt="" className="absolute top-0 right-0 h-full w-1/2 transition duration-500 group-hover:scale-105" />
          <div className="relative max-w-[55%]">
            <p className="eyebrow text-brand-700">Finishing touches</p>
            <p className="mt-1 font-display text-2xl">Stoles, scrunchies and beauty</p>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-700 group-hover:underline">Shop accessories →</span>
          </div>
        </Link>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="eyebrow">Just in</p>
            <h2 className="mt-1 font-display text-3xl">New arrivals</h2>
          </div>
          <Link href="/search" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
        </div>
        <ProductGrid products={latest} />
      </section>

      <section className="rounded-3xl bg-brand-800 px-6 py-12 text-center text-cream sm:px-12">
        <p className="text-xs font-semibold tracking-[0.22em] text-gold-light uppercase">Our story</p>
        <p className="mx-auto mt-3 max-w-3xl font-display text-2xl leading-snug sm:text-3xl">
          Different ventures, one vision: quality, trust and progress.
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-cream/80">
          From import and export to handcrafted lifestyle products, Hi-Look Overseas has grown on honest work and lasting relationships.
        </p>
        <Link href="/about" className="btn-light mt-6">Read our story</Link>
      </section>
    </div>
  );
}
