import Link from "next/link";
import { HeroCarousel } from "@/components/hero-carousel";
import { HandIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { Mandala } from "@/components/motion/mandala";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { SectionHeading } from "@/components/section-heading";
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

  const ribbon = ["Sarees", "Fashion Jewellery", "Crochet", "Purses", "Handicrafts", "Home Furnishing", "Accessories"];

  return (
    <div className="space-y-24">
      {/* full width, right under the navbar */}
      <div className="-mt-6 mx-[calc(50%-50vw)]">
        <HeroCarousel slides={slides} />
      </div>

      <section className="-mt-12 grid grid-cols-2 gap-y-6 rounded-3xl border border-sand bg-white/70 px-4 py-6 shadow-[0_20px_50px_-30px_rgba(74,28,39,0.35)] backdrop-blur sm:px-8 lg:grid-cols-4 lg:divide-x lg:divide-sand">
        {promises.map(({ icon: Icon, title, text }, i) => (
          <div key={title} data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties} className="flex items-center gap-3 lg:justify-center lg:px-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/50 bg-cream text-brand-600"><Icon /></span>
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-xs leading-snug text-muted">{text}</span>
            </span>
          </div>
        ))}
      </section>

      <section>
        <SectionHeading center eyebrow="Explore the collection" title="Shop by *category*" />
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-7">
          {tree.map((c, i) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              data-reveal
              style={{ "--d": `${i * 70}ms` } as React.CSSProperties}
              className="group w-[38%] shrink-0 snap-start text-center sm:w-auto"
            >
              <div className="relative">
                <div className="absolute -inset-1.5 arch border border-gold/0 transition duration-500 group-hover:-inset-2.5 group-hover:border-gold" />
                <div className="relative aspect-[3/4] overflow-hidden arch bg-sand shadow-[0_18px_30px_-22px_rgba(74,28,39,0.5)]">
                  <ProductImage src={c.image_url} alt={c.name} className="h-full w-full transition duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-900/25 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                </div>
              </div>
              <p className="mt-4 text-sm font-semibold tracking-wide transition-colors group-hover:text-brand-700">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* slow ribbon of category names in italic serif */}
      <div aria-hidden className="mx-[calc(50%-50vw)] overflow-hidden border-y border-sand bg-sand/40 py-5">
        <div className="flex w-max animate-marquee [animation-duration:55s]">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {[...ribbon, ...ribbon].map((w, i) => (
                <span key={i} className="flex items-center gap-8 px-8 font-serif text-3xl text-brand-700 italic sm:text-4xl">
                  {w}
                  <span className="font-sans text-base text-gold not-italic">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {featured.length > 0 && (
        <section>
          <SectionHeading eyebrow="Loved by our customers" title="Our *bestsellers*" href="/search" />
          <ProductGrid products={featured} />
        </section>
      )}

      <section className="grid gap-5 md:grid-cols-2">
        <Link href="/category/purses" data-reveal="zoom" className="group relative flex min-h-72 items-center overflow-hidden rounded-[2rem] bg-brand-700 p-7 text-cream sm:p-10">
          <div aria-hidden className="pattern-jaali absolute inset-0 opacity-20" />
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
            <ProductImage src={purseCover} alt="" className="h-full w-full transition duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-110" />
          </div>
        </Link>
        <Link href="/category/accessories" data-reveal="zoom" style={{ "--d": "120ms" } as React.CSSProperties} className="group relative flex min-h-72 items-center overflow-hidden rounded-[2rem] bg-sand p-7 sm:p-10">
          <div aria-hidden className="pattern-jaali-light absolute inset-0" />
          <div aria-hidden className="absolute -right-24 -bottom-24 w-80 text-brand-600/15"><Mandala className="w-full animate-spin-slow" /></div>
          <div className="relative z-10 max-w-[52%]">
            <p className="eyebrow">Finishing touches</p>
            <p className="mt-3 font-display text-2xl leading-tight sm:text-3xl">Stoles, scrunchies <em className="accent">and</em> beauty</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
              <span className="link-draw pb-0.5">Shop accessories</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </div>
          <div className="absolute top-6 right-6 bottom-6 w-[38%] sm:top-8 sm:right-8 sm:bottom-8 overflow-hidden arch ring-1 ring-brand-600/20">
            <ProductImage src={accessoryCover} alt="" className="h-full w-full transition duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-110" />
          </div>
        </Link>
      </section>

      <section>
        <SectionHeading eyebrow="Just in" title="New *arrivals*" href="/search" />
        <ProductGrid products={latest} />
      </section>

      <section data-reveal="zoom" className="relative overflow-hidden rounded-[2rem] bg-brand-800 px-6 py-16 text-center text-cream sm:px-12 sm:py-20">
        <div aria-hidden className="pattern-jaali absolute inset-0 opacity-15" />
        <div aria-hidden className="absolute top-1/2 left-1/2 w-[640px] -translate-x-1/2 -translate-y-1/2 text-gold/20"><Mandala className="w-full animate-spin-slow" /></div>
        <div className="relative">
          <p className="text-[11px] font-semibold tracking-[0.32em] text-gold-light uppercase">Our story</p>
          <p className="mx-auto mt-5 max-w-3xl font-display text-3xl leading-tight sm:text-5xl">
            Different ventures, one vision: <em className="accent text-gold-light">quality, trust and progress.</em>
          </p>
          <div className="ornament mt-6" aria-hidden>✦</div>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-cream/80">
            From import and export to handcrafted lifestyle products, Hi-Look Overseas has grown on honest work and lasting relationships.
          </p>
          <Link href="/about" className="btn-light mt-8">Read our story</Link>
        </div>
      </section>
    </div>
  );
}
