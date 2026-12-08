import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { Gallery } from "@/components/gallery";
import { PincodeCheck } from "@/components/pincode-check";
import { getProductBySlug } from "@/lib/catalog";
import { env } from "@/lib/env";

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
  const product = await getProductBySlug(slug);
  if (!product) notFound();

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
    <div className="grid gap-8 md:grid-cols-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Gallery images={product.product_images} name={product.name} />
      <div className="space-y-5">
        {product.categories && (
          <Link href={`/category/${product.categories.slug}`} className="text-sm text-brand-700 hover:underline">
            {product.categories.name}
          </Link>
        )}
        <h1 className="font-serif text-3xl">{product.name}</h1>
        <AddToCart product={product} />
        <PincodeCheck weightGrams={product.weight_grams} />
        <div>
          <h2 className="mb-1 font-semibold">Description</h2>
          <p className="text-sm leading-relaxed whitespace-pre-line text-muted">{product.description}</p>
        </div>
        <ul className="space-y-1 text-sm text-muted">
          <li>✓ Secure payment with UPI, cards and netbanking</li>
          {env.codEnabled() && <li>✓ Cash on delivery available</li>}
          <li>✓ Shipped with tracking across India</li>
        </ul>
      </div>
    </div>
  );
}
