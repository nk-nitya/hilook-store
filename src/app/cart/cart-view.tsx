"use client";
import Link from "next/link";
import { useAccount } from "@/components/header/use-account";
import { useCart } from "@/components/cart-provider";
import { ProductImage } from "@/components/product-image";
import { QuantityStepper } from "@/components/quantity-stepper";
import { formatINR } from "@/lib/format";

const LockIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
    <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
  </svg>
);

export function CartView({ freeAbovePaise, cod, open }: { freeAbovePaise: number; cod: boolean; open: boolean }) {
  const { lines, ready, count, subtotalPaise, setQuantity, remove } = useCart();
  const account = useAccount();

  if (!ready) {
    return (
      <div className="grid min-h-[40vh] place-items-center" role="status" aria-label="Loading your cart">
        <span className="loading-mark logo-mask block h-12" style={{ maskImage: "url(/brand/hilook-mark.svg)", WebkitMaskImage: "url(/brand/hilook-mark.svg)", aspectRatio: "1201 / 1194" }} />
      </div>
    );
  }
  if (lines.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="eyebrow">Your bag</p>
        <h1 className="mt-2 font-display text-4xl">Your cart is <em className="accent">empty</em></h1>
        <p className="mt-3 text-muted">Find something you love and it will wait for you here.</p>
        <Link href="/" className="btn mt-8">Continue shopping</Link>
      </div>
    );
  }

  const left = Math.max(0, freeAbovePaise - subtotalPaise);
  const progress = Math.min(100, (subtotalPaise / Math.max(1, freeAbovePaise)) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-10">
      <div>
        <p className="eyebrow">Your bag</p>
        <h1 className="mt-1 mb-6 font-display text-4xl">
          Shopping <em className="accent">cart</em> <span className="align-middle text-base font-normal text-muted">({count} {count === 1 ? "item" : "items"})</span>
        </h1>
        <ul className="space-y-3">
          {lines.map((l) => (
            <li key={`${l.productId}:${l.variantId}`} className="group flex gap-4 rounded-2xl border border-sand bg-white/70 p-3 transition duration-300 hover:border-gold/50 hover:shadow-[0_18px_40px_-28px_rgba(74,28,39,0.5)] sm:p-4">
              <Link href={`/product/${l.slug}`} className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-sand sm:h-28 sm:w-24">
                <ProductImage src={l.image} alt={l.name} className="h-full w-full transition duration-700 group-hover:scale-105" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/product/${l.slug}`} className="line-clamp-2 font-medium hover:text-brand-700">{l.name}</Link>
                    {l.variantName && <p className="text-sm text-muted">{l.variantName}</p>}
                    <p className="mt-0.5 text-sm text-muted">{formatINR(l.pricePaise)} each</p>
                  </div>
                  <p className="shrink-0 font-semibold text-brand-800">{formatINR(l.pricePaise * l.quantity)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <QuantityStepper size="sm" value={l.quantity} onChange={(n) => setQuantity(l.productId, l.variantId, n)} />
                  <button
                    type="button"
                    onClick={() => remove(l.productId, l.variantId)}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-red-50 hover:text-red-700"
                  >
                    <TrashIcon /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
          <span aria-hidden>←</span> <span className="link-draw pb-0.5">Continue shopping</span>
        </Link>
      </div>

      <aside className="h-fit lg:sticky lg:top-32">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-brand-800 p-6 text-cream shadow-[0_30px_60px_-30px_rgba(74,28,39,0.7)]">
          <div aria-hidden className="pattern-craft absolute inset-0 opacity-10" />
          <div className="relative">
            <h2 className="font-display text-2xl">Order <em className="accent text-gold-light">summary</em></h2>

            <div className="mt-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="text-sm">
                {left > 0 ? (
                  <>Add <b className="text-gold-light">{formatINR(left)}</b> more for <b>free delivery</b></>
                ) : (
                  <>You&apos;ve unlocked <b className="text-gold-light">free delivery</b> ✦</>
                )}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gradient-to-r from-gold to-gold-light transition-[width] duration-700 ease-out" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-cream/70">Items ({count})</dt><dd>{formatINR(subtotalPaise)}</dd></div>
              <div className="flex justify-between"><dt className="text-cream/70">Delivery</dt><dd>{left > 0 ? "At checkout" : "Free"}</dd></div>
              <div className="flex items-baseline justify-between border-t border-white/15 pt-4">
                <dt className="font-semibold">Subtotal</dt>
                <dd className="font-display text-3xl">{formatINR(subtotalPaise)}</dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-cream/60">Inclusive of all taxes. Delivery is worked out from your pincode.</p>

            {open ? (
              <>
                <Link href="/checkout" className="btn-light mt-6 w-full py-3.5 text-base">
                  <LockIcon /> Checkout securely
                </Link>
    
                <div className="mt-5 flex flex-wrap justify-center gap-1.5 text-[11px] text-cream/70">
                  {["UPI", "Cards", "Netbanking", ...(cod ? ["Cash on delivery"] : [])].map((m) => (
                    <span key={m} className="rounded-full border border-white/20 px-2.5 py-0.5">{m}</span>
                  ))}
                </div>
                <p className="mt-3 text-center text-[11px] text-cream/50">Payments secured by Razorpay</p>
              </>
            ) : (
              <div className="mt-6 rounded-2xl border border-gold/50 p-4 text-center">
                <p className="font-display text-xl">Opening <em className="accent text-gold-light">soon</em></p>
                <p className="mt-1 text-sm text-cream/80">You can&apos;t place an order yet. Your cart is saved for you.</p>
                {account?.admin && (
                  <Link href="/checkout" className="btn-light mt-4 w-full">Test checkout (only you see this)</Link>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
