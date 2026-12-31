import type { ProductFull } from "@/lib/types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { Gallery } from "@/components/gallery";
import { PincodeCheck } from "@/components/pincode-check";
import { WishlistButton } from "@/components/wishlist-button";
import { getCategories, getProductBySlug, listProductSlugs } from "@/lib/catalog";
import { env } from "@/lib/env";

// Product pages are built ahead of time and refreshed in the background
// (every 5 minutes, or at once when you edit a product in /admin).
export const revalidate = 300;

export async function generateStaticParams() {
  try {
    return (await listProductSlugs()).map((slug) => ({ slug }));
  } catch {
    return []; // build without Supabase: pages are made on first visit instead
  }
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = product.product_images[0]?.url;
  return {
    title: product.name,
    description: product.description.slice(0, 160) || `Buy ${product.name} online.`,
    alternates: { canonical: `/product/${slug}` },
    openGraph: { title: product.name, images: image ? [image] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const [product, categories] = await Promise.all([getProductBySlug(slug), getCategories()]);
  if (!product) notFound();
  const category = categories.find((c) => c.id === product.category_id);
  const parent = category?.parent_id ? categories.find((c) => c.id === category.parent_id) : undefined;
  const crumbs = [parent, category].filter((c): c is NonNullable<typeof c> => Boolean(c));

  const totalStock = product.product_variants.length
    ? product.product_variants.reduce((s, v) => s + v.stock, 0)
    : product.stock;

  // Structured data helps Google show price and stock in search results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku ?? undefined,
    image: product.product_images.map((i) => new URL(i.url, env.siteUrl()).toString()),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (product.price_paise / 100).toFixed(2),
      availability: totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${env.siteUrl()}/product/${product.slug}`,
    },
  };

  return (
    <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Gallery images={product.product_images} name={product.name} />
      <div className="space-y-5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          {crumbs.map((c) => (
            <span key={c.id} className="flex gap-1.5">
              <span aria-hidden>/</span>
              <Link href={`/category/${c.slug}`} className="hover:text-brand-700">{c.name}</Link>
            </span>
          ))}
        </nav>
        <div>
          <h1 className="animate-[fade-up_.7s_var(--ease-out-soft)_both] font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          {product.sku && <p className="mt-1 text-xs tracking-wide text-muted">Product code: {product.sku}</p>}
        </div>
        <AddToCart product={product} open={env.shopOpen()} />
        <WishlistButton
          variant="full"
          item={{ productId: product.id, slug: product.slug, name: product.name, image: product.product_images[0]?.url ?? null, pricePaise: product.price_paise }}
        />
        <PincodeCheck weightGrams={product.weight_grams} />
        <div>
          <h2 className="eyebrow mb-2">Description</h2>
          <p className="text-sm leading-relaxed whitespace-pre-line text-muted">{product.description}</p>
        </div>
        <ProductDetails product={product} />
        <ul className="space-y-1 text-sm text-muted">
          <li>✓ Secure payment with UPI, cards and netbanking</li>
          {env.codEnabled() && <li>✓ Cash on delivery available</li>}
          <li>✓ Shipped with tracking across India</li>
        </ul>
      </div>
    </div>
  );
}

/** Details the packet carries, which online shops in India must show too. */
function ProductDetails({ product }: { product: ProductFull }) {
  const rows = [
    ["Country of origin", product.country_of_origin],
    ["Net quantity", product.net_quantity],
    ["Maker or packer", product.manufacturer],
    ["Importer", product.importer],
    ["Best before", product.best_before],
  ].filter((r): r is [string, string] => Boolean(r[1]));
  if (rows.length === 0) return null;
  return (
    <div>
      <h2 className="eyebrow mb-2">Product information</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
