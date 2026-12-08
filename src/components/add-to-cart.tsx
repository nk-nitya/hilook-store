"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatINR } from "@/lib/format";
import type { ProductFull } from "@/lib/types";
import { useCart } from "./cart-provider";

export function AddToCart({ product }: { product: ProductFull }) {
  const { add } = useCart();
  const router = useRouter();
  const variants = product.product_variants;
  const [variantId, setVariantId] = useState<string | null>(variants.find((v) => v.stock > 0)?.id ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const variant = variants.find((v) => v.id === variantId) ?? null;
  const price = variant?.price_paise ?? product.price_paise;
  const stock = variants.length ? (variant?.stock ?? 0) : product.stock;
  const canBuy = stock > 0 && (variants.length === 0 || variant !== null);

  function addLine(goToCart: boolean) {
    add({
      productId: product.id,
      variantId: variant?.id ?? null,
      quantity: qty,
      name: product.name,
      variantName: variant?.name ?? null,
      slug: product.slug,
      image: product.product_images[0]?.url ?? null,
      pricePaise: price,
    });
    setAdded(true);
    if (goToCart) router.push("/cart");
  }

  return (
    <div className="space-y-4">
      <p className="text-2xl font-semibold">
        {formatINR(price)}
        {product.mrp_paise && product.mrp_paise > price && (
          <span className="ml-3 text-base font-normal text-muted line-through">{formatINR(product.mrp_paise)}</span>
        )}
        <span className="ml-2 text-xs font-normal text-muted">incl. of all taxes</span>
      </p>

      {variants.length > 0 && (
        <div>
          <p className="label">Choose an option</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                disabled={v.stock <= 0}
                onClick={() => {
                  setVariantId(v.id);
                  setQty(1);
                }}
                className={`rounded-full border px-4 py-1.5 text-sm ${
                  v.id === variantId ? "border-brand-600 bg-brand-50 text-brand-700" : "border-stone-300"
                } disabled:opacity-40 disabled:line-through`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {canBuy ? (
        <>
          <div className="flex items-center gap-3">
            <label htmlFor="qty" className="text-sm">Quantity</label>
            <select id="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="input w-20">
              {Array.from({ length: Math.min(10, stock) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            {stock <= 5 && <span className="text-sm text-amber-700">Only {stock} left</span>}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-outline" onClick={() => addLine(false)}>
              {added ? "Added ✓" : "Add to cart"}
            </button>
            <button type="button" className="btn" onClick={() => addLine(true)}>Buy now</button>
          </div>
        </>
      ) : (
        <p className="font-medium text-red-700">Out of stock</p>
      )}
    </div>
  );
}
