import Link from "next/link";
import { AccentTitle } from "@/components/accent-title";
import { Arriving } from "@/components/arriving";
import { Band } from "@/components/band";
import { HeroCarousel } from "@/components/hero-carousel";
import { HandIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { Mandala } from "@/components/motion/mandala";
import { ComingSoon } from "@/components/prebook";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { SectionHeading } from "@/components/section-heading";
import { getCategoryPhotos, getShopCategories, getSoonCategories, inShopPhotos, listProducts, withCovers } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { env } from "@/lib/env";
import { formatINR } from "@/lib/format";
import { photoPosition } from "@/lib/showcase";
import { HERO_SLIDES, SOON_SLIDE } from "@/lib/hero";
import { TaglineBand } from "@/components/tagline";

// Built once and refreshed in the background every 5 minutes (or at once
// when you change products or categories in /admin).
export const revalidate = 300;

export default async function HomePage() {
  const [categories, soon, featured, latest] = await Promise.all([
    getShopCategories(),
    getSoonCategories(),
    listProducts({ featured: true, limit: 8 }),
    listProducts({ limit: 8 }),
  ]);
  const tree = buildCategoryTree(await withCovers(categories));
  const soonTree = buildCategoryTree(await withCovers(soon));
  const inShop = (slug: string) => categories.some((c) => c.slug === slug);
  // With only a few main categories, show their sub-categories as tiles instead.
  const tiles = tree.length < 4 ? tree.flatMap((c) => (c.children.length > 1 ? c.children.map((k) => ({ ...k, children: [] })) : [c])) : tree;
  // Each slide shows its chosen photos, or other photos of its category if those are gone.
  const slides = await Promise.all(
    HERO_SLIDES.filter((s) => inShop(s.category)).map(async (s) => {
      const photos = [...(await inShopPhotos(s.images)), ...(await getCategoryPhotos(categories, s.category, 2)), ...s.images];
      return { ...s, images: [photos[0], photos[1]] as [string, string] };
    }),
  );

  // The last banner hints at the categories that are on the way.
  const teaser = soonTree.find((c) => c.slug === "purses") ?? soonTree[0];
  if (teaser?.image_url) slides.push({ ...SOON_SLIDE, images: [teaser.image_url, teaser.image_url] });

  // Feature banners also switch to your own photos once uploaded.
  const [purses, accessories] = await Promise.all([
    getCategoryPhotos(categories, "purses", 1),
    getCategoryPhotos(categories, "accessories", 1),
  ]);
  const purseCover = purses[0] ?? "/catalogue/zardozi-potli-bag-1.svg";
  const accessoryCover = accessories[0] ?? "/catalogue/kashmiri-embroidered-stole-2.svg";

  const promises = [
    { icon: HandIcon, title: "Handpicked", text: "Chosen from Indian artisans and makers" },
    { icon: ShieldIcon, title: "Secure payments", text: "UPI, cards and netbanking via Razorpay" },
    { icon: TruckIcon, title: "Pan-India delivery", text: `Free above ${formatINR(env.freeShippingAbovePaise())}` },
    { icon: ReturnIcon, title: "Easy help", text: "Damaged item? We replace or refund" },
  ];

  // Coloured bands sit edge to edge, down to the footer (the negative margin closes its gap).
  return (
    <div className="-mb-[7.5rem]">
      {/* full width, right under the navbar */}
      <div className="-mt-6 mx-[calc(50%-50vw)]">
        <HeroCarousel slides={slides} />
      </div>

      <Band bg="#e8d8c8" slim>
        <section className="grid grid-cols-2 gap-y-6 rounded-3xl border border-sand bg-white/70 px-4 py-6 shadow-[0_20px_50px_-30px_rgba(74,28,39,0.35)] backdrop-blur sm:px-8 lg:grid-cols-4 lg:divide-x lg:divide-sand">
          {promises.map(({ icon: Icon, title, text }) => (
            <div key={title} data-reveal className="flex items-center gap-3 lg:justify-center lg:px-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/50 bg-cream text-brand-600"><Icon /></span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs leading-snug text-muted">{text}</span>
              </span>
            </div>
          ))}
        </section>
      </Band>

      {/* brand tagline on a burgundy ribbon */}
      <TaglineBand />

      <Band bg="#ead6b3" crochet>
        <SectionHeading eyebrow="Explore the collection" title="Shop by *category*" />
        {/* bento grid: the first category gets the big tile */}
        <div className="grid auto-rows-[170px] grid-cols-2 gap-3 sm:auto-rows-[200px] sm:gap-4 lg:auto-rows-[220px] lg:grid-cols-4">
          {tiles.map((c, i) => {
            const big = i === 0;
            const wide = tiles.length === 7 && i >= 5;
            // three categories: two upright tiles beside the big one, the same shape as the photos
            const tall = tiles.length === 3 && i > 0;
            return (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                data-reveal
                data-spotlight
                className={`group relative overflow-hidden rounded-[1.5rem] bg-sand ${big ? "col-span-2 row-span-2" : ""} ${wide ? "lg:col-span-2" : ""} ${tall ? "lg:row-span-2" : ""}`}
              >
                <ProductImage src={c.image_url} position={photoPosition(c.image_url)} alt="" className="absolute inset-0 h-full w-full transition duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-brand-900/15 to-transparent transition-opacity duration-500 group-hover:from-brand-900/95" />
                <div className="tilt-glare" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-cream sm:p-5">
                  <div>
                    <p className={`font-display leading-tight ${big ? "text-3xl sm:text-4xl" : "text-lg sm:text-xl"}`}>{c.name}</p>
                    {big && c.children.length > 0 && (
                      <p className="mt-1 hidden text-sm text-cream/75 sm:block">{c.children.map((k) => k.name).join(" · ")}</p>
                    )}
                  </div>
                  <span className="grid h-9 w-9 shrink-0 translate-x-1 place-items-center rounded-full bg-cream/15 text-cream opacity-80 backdrop-blur transition duration-500 group-hover:translate-x-0 group-hover:bg-cream group-hover:text-brand-700 group-hover:opacity-100" aria-hidden>
                    →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Band>

      {featured.length > 0 && (
        <Band bg="#17403f" dark>
          <SectionHeading eyebrow="Handpicked for you" title="Our *favourites*" href="/search" />
          <ProductGrid products={featured} />
        </Band>
      )}

      <Band bg="#e8d8c8">
        <SectionHeading eyebrow="Just in" title="New *arrivals*" href="/search" />
        <ProductGrid products={latest} />
      </Band>

      {(inShop("purses") || inShop("accessories")) && (
      <section className="grid gap-5 py-16 md:grid-cols-2">
        {inShop("purses") && <Link href="/category/purses" data-reveal="zoom" className="group relative flex min-h-72 items-center overflow-hidden rounded-[2rem] bg-brand-700 p-7 text-cream sm:p-10">
          <div aria-hidden className="pattern-craft absolute inset-0 opacity-20" />
          <div aria-hidden className="absolute -right-24 -bottom-24 w-80 text-gold/30"><Mandala className="w-full animate-spin-slow" /></div>
          <div className="relative z-10 max-w-[52%]">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-gold-light uppercase">Festive picks</p>
            <p className="mt-3 font-display text-2xl leading-tight sm:text-3xl">Potlis, clutches <em className="accent">and</em> handbags</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold-light">
              <span className="link-draw pb-0.5">Shop purses</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </div>
          <div className="absolute top-6 right-6 bottom-6 w-[38%] sm:top-8 sm:right-8 sm:bottom-8 overflow-hidden arch ring-1 ring-gold/50">
            <div data-parallax="0.25" className="absolute -inset-y-[12%] inset-x-0"><ProductImage src={purseCover} alt="" className="h-full w-full transition duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-110" /></div>
          </div>
        </Link>}
        {inShop("accessories") && <Link href="/category/accessories" data-reveal="zoom" className="group relative flex min-h-72 items-center overflow-hidden rounded-[2rem] bg-sand p-7 sm:p-10">
          <div aria-hidden className="pattern-craft-light absolute inset-0" />
          <div aria-hidden className="absolute -right-24 -bottom-24 w-80 text-brand-600/15"><Mandala className="w-full animate-spin-slow" /></div>
          <div className="relative z-10 max-w-[52%]">
            <p className="eyebrow">Finishing touches</p>
            <p className="mt-3 font-display text-2xl leading-tight sm:text-3xl">Stoles, scrunchies <em className="accent">and</em> more</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
              <span className="link-draw pb-0.5">Shop accessories</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </div>
          <div className="absolute top-6 right-6 bottom-6 w-[38%] sm:top-8 sm:right-8 sm:bottom-8 overflow-hidden arch ring-1 ring-brand-600/20">
            <div data-parallax="0.25" className="absolute -inset-y-[12%] inset-x-0"><ProductImage src={accessoryCover} alt="" className="h-full w-full transition duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-110" /></div>
          </div>
        </Link>}
      </section>
      )}

      {soonTree.length > 0 && (
        <Band bg="#ead6b3" crochet>
          <Arriving tree={soonTree} />
        </Band>
      )}

      <Band bg="var(--color-cream)">
        <div className="space-y-12 sm:space-y-16">
          <ComingSoon />
          <section data-scrub-scale className="relative overflow-hidden rounded-[2rem] bg-brand-800 px-6 py-16 text-center text-cream sm:px-12 sm:py-20">
            <div aria-hidden className="pattern-jaali absolute inset-0 opacity-15" />
            <div aria-hidden data-parallax="0.4" className="absolute top-1/2 left-1/2 w-[640px] -translate-x-1/2 -translate-y-1/2 text-gold/20"><Mandala className="w-full animate-spin-slow" /></div>
            <div className="relative">
              <p className="text-[11px] font-semibold tracking-[0.32em] text-gold-light uppercase">Our story</p>
              <p data-words className="mx-auto mt-5 max-w-3xl font-display text-3xl leading-tight sm:text-5xl [&_em]:text-gold-light">
                <AccentTitle split text="Different ventures, one vision: *quality, trust and progress.*" />
              </p>
              <div className="ornament mt-6" aria-hidden>✦</div>
              <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-cream/80">
                From import and export to handcrafted lifestyle products, Hi-Look Overseas has grown on honest work and lasting relationships.
              </p>
              <Link href="/about" className="btn-light mt-8">Read our story</Link>
            </div>
          </section>
        </div>
      </Band>
    </div>
  );
}
