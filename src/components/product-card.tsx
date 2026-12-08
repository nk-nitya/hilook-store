import Link from "next/link";
import { formatINR } from "@/lib/format";
import type { ProductWithImages } from "@/lib/types";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: ProductWithImages }) {
  const image = product.product_images?.[0];
  const off =
    product.mrp_paise && product.mrp_paise > product.price_paise
      ? Math.round(((product.mrp_paise - product.price_paise) / product.mrp_paise) * 100)
      : 0;
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100">
        <ProductImage
          src={image?.url}
          alt={image?.alt ?? product.name}
          className="h-full w-full transition duration-300 group-hover:scale-105"
        />
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">
            {off}% off
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-stone-800/80 px-2 py-0.5 text-xs text-white">
            Sold out
          </span>
        )}
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm font-medium group-hover:text-brand-700">{product.name}</h3>
      <p className="mt-0.5 text-sm">
        <span className="font-semibold">{formatINR(product.price_paise)}</span>
        {off > 0 && <span className="ml-2 text-xs text-muted line-through">{formatINR(product.mrp_paise!)}</span>}
      </p>
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductWithImages[] }) {
  if (products.length === 0) {
    return <p className="py-12 text-center text-muted">No products found.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
