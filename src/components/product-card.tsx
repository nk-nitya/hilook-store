import Link from "next/link";
import { formatINR } from "@/lib/format";
import type { ProductWithImages } from "@/lib/types";
import { ProductImage } from "./product-image";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({ product }: { product: ProductWithImages }) {
  const image = product.product_images?.[0];
  const hover = product.product_images?.[1];
  const off =
    product.mrp_paise && product.mrp_paise > product.price_paise
      ? Math.round(((product.mrp_paise - product.price_paise) / product.mrp_paise) * 100)
      : 0;
  return (
    <div className="group relative">
      {/* opens in a new tab, so shoppers keep their place in the list */}
      <Link href={`/product/${product.slug}`} target="_blank" prefetch={false} className="block">
        <div data-spotlight className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-sand shadow-[0_1px_0_rgba(112,45,59,0.06)] transition duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-1 group-hover:shadow-[0_24px_40px_-22px_rgba(74,28,39,0.45)]">
          <ProductImage
            src={image?.url}
            alt={image?.alt ?? product.name}
            className={`h-full w-full transition duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06] ${hover ? "group-hover:opacity-0" : ""}`}
          />
          {hover && (
            <ProductImage src={hover.url} alt="" className="absolute inset-0 h-full w-full opacity-0 transition duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06] group-hover:opacity-100" />
          )}
          <div className="tilt-glare" aria-hidden />
          {/* soft inner frame so photos and art both sit nicely in the card */}
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.25rem] ring-1 ring-black/5 ring-inset" />
          {off > 0 && (
            <span className="absolute top-3 left-3 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
              {off}% off
            </span>
          )}
          {product.stock <= 0 && (
            <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] text-white backdrop-blur">Sold out</span>
          )}
          {/* "View details" slides up on hover (desktop) */}
          <span className="absolute inset-x-3 bottom-3 hidden translate-y-3 rounded-full bg-cream/90 py-2.5 text-center text-xs font-semibold tracking-[0.18em] text-brand-700 uppercase opacity-0 shadow-lg backdrop-blur transition duration-500 ease-[var(--ease-out-soft)] group-hover:translate-y-0 group-hover:opacity-100 md:block">
            View details
          </span>
        </div>
        <h3 className="mt-3 line-clamp-2 text-[15px] leading-snug font-medium transition-colors group-hover:text-brand-700 [.on-dark_&]:group-hover:text-gold-light">{product.name}</h3>
        <p className="mt-1 flex items-baseline gap-2 text-sm">
          <span className="font-semibold text-brand-800 [.on-dark_&]:text-gold-light">{formatINR(product.price_paise)}</span>
          {off > 0 && <span className="text-xs text-muted [.on-dark_&]:text-cream/70">MRP <s>{formatINR(product.mrp_paise!)}</s></span>}
        </p>
      </Link>
      <div className="absolute top-3 right-3">
        <WishlistButton
          item={{ productId: product.id, slug: product.slug, name: product.name, image: image?.url ?? null, pricePaise: product.price_paise }}
        />
      </div>
    </div>
  );
}

export function ProductGrid({ products }: { products: ProductWithImages[] }) {
  if (products.length === 0) {
    return <p className="py-12 text-center text-muted">No products found.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
      {products.map((p) => (
        // cards rise in a gentle left-to-right ripple
        <div key={p.id} data-reveal>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}
