"use client";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { ProductImage } from "@/components/product-image";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const { lines, ready, subtotalPaise, setQuantity, remove } = useCart();

  if (!ready) return <p className="py-12 text-center text-muted">Loading your cart...</p>;
  if (lines.length === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="font-display text-3xl">Your cart is empty</h1>
        <Link href="/" className="btn mt-6">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="mb-4 font-display text-3xl">Your cart</h1>
        <ul className="divide-y divide-stone-200 card">
          {lines.map((l) => (
            <li key={`${l.productId}:${l.variantId}`} className="flex gap-4 p-4">
              <Link href={`/product/${l.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                <ProductImage src={l.image} alt={l.name} className="h-full w-full" />
              </Link>
              <div className="flex-1">
                <Link href={`/product/${l.slug}`} className="font-medium hover:text-brand-700">{l.name}</Link>
                {l.variantName && <p className="text-sm text-muted">{l.variantName}</p>}
                <p className="text-sm">{formatINR(l.pricePaise)}</p>
                <div className="mt-2 flex items-center gap-3">
                  <select
                    aria-label="Quantity"
                    value={l.quantity}
                    onChange={(e) => setQuantity(l.productId, l.variantId, Number(e.target.value))}
                    className="input w-20"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => remove(l.productId, l.variantId)} className="text-sm text-red-700 hover:underline">
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-semibold">{formatINR(l.pricePaise * l.quantity)}</p>
            </li>
          ))}
        </ul>
      </div>
      <aside className="card h-fit space-y-3 p-5">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-semibold">{formatINR(subtotalPaise)}</span>
        </div>
        <p className="text-xs text-muted">Shipping is calculated at checkout from your pincode.</p>
        <Link href="/checkout" className="btn w-full">Checkout</Link>
      </aside>
    </div>
  );
}
