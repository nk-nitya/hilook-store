"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatINR } from "@/lib/format";
import type { ProductFull } from "@/lib/types";
import { useCart } from "./cart-provider";
import { PrebookSoonBox, PrebookSoonButton } from "./prebook";
import { QuantityStepper } from "./quantity-stepper";

export function AddToCart({ product, open }: { product: ProductFull; open: boolean }) {
  const { add } = useCart();
  const router = useRouter();
  const variants = product.product_variants;
  const [variantId, setVariantId] = useState<string | null>(variants.find((v) => v.stock > 0)?.id ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(0);
  // the "Added" state settles back after a moment, so it can play again
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 2200);
    return () => clearTimeout(t);
  }, [added]);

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
    setAdded((n) => n + 1);
    if (goToCart) router.push("/cart");
  }

  return (
    <div className="space-y-4">
      <p className="text-2xl font-semibold">
        {formatINR(price)}
        {product.mrp_paise && product.mrp_paise > price && (
          <span className="ml-3 text-base font-normal text-muted">MRP <s>{formatINR(product.mrp_paise)}</s></span>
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
                className={`rounded-full border px-4 py-1.5 text-sm transition duration-200 hover:border-brand-500 ${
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
            <span className="text-sm">Quantity</span>
            <QuantityStepper value={qty} onChange={setQty} max={Math.min(10, stock)} />
            {stock <= 5 && <span className="text-sm text-amber-700">Only {stock} left</span>}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className={`btn-outline min-w-36 ${added ? "border-emerald-700 bg-emerald-700 !text-white hover:bg-emerald-700" : ""}`}
              onClick={() => addLine(false)}
              aria-live="polite"
            >
              {added ? (
                <span key={added} className="flex animate-[fade-up_.35s_var(--ease-out-soft)] items-center gap-1.5">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12.5 10 17 19 7" pathLength={1} strokeDasharray={1} style={{ animation: "draw .45s .1s var(--ease-out-soft) both" }} />
                  </svg>
                  Added to cart
                </span>
              ) : (
                "Add to cart"
              )}
            </button>
            {open ? (
              <button type="button" className="btn" onClick={() => addLine(true)}>Buy now</button>
            ) : (
              <button type="button" disabled className="btn">Orders open soon</button>
            )}
          </div>
          <PrebookSoonButton />
        </>
      ) : (
        <>
          <p className="font-medium text-red-700">Out of stock</p>
          <PrebookSoonBox />
        </>
      )}
    </div>
  );
}
