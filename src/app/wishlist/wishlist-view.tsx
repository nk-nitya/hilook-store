"use client";
import Link from "next/link";
import { HeartIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { useWishlist } from "@/components/wishlist-provider";
import { formatINR } from "@/lib/format";

export function WishlistView() {
  const { items, ready, remove } = useWishlist();
  if (!ready) return <p className="py-12 text-center text-muted">Loading your wishlist...</p>;
  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-600"><HeartIcon className="h-8 w-8" /></span>
        <h1 className="mt-4 font-display text-3xl">Your wishlist is empty</h1>
        <p className="mt-2 text-muted">Tap the heart on any product to save it here.</p>
        <Link href="/" className="btn mt-6">Start shopping</Link>
      </div>
    );
  }
  return (
    <div>
      <h1 className="font-display text-3xl">My wishlist</h1>
      <p className="mt-1 mb-6 text-sm text-muted">{items.length} saved {items.length === 1 ? "item" : "items"}. Saved on this device.</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((i) => (
          <div key={i.productId}>
            <Link href={`/product/${i.slug}`} target="_blank" prefetch={false} className="group block">
              <div className="aspect-square overflow-hidden rounded-2xl bg-sand">
                <ProductImage src={i.image} alt={i.name} className="h-full w-full transition duration-500 group-hover:scale-105" />
              </div>
              <h2 className="mt-2.5 line-clamp-2 text-sm font-medium group-hover:text-brand-700">{i.name}</h2>
              <p className="text-sm font-semibold">{formatINR(i.pricePaise)}</p>
            </Link>
            <div className="mt-2 flex gap-2">
              <Link href={`/product/${i.slug}`} target="_blank" prefetch={false} className="btn flex-1 px-3 py-2 text-xs">Choose &amp; add to cart</Link>
              <button type="button" onClick={() => remove(i.productId)} className="rounded-full border border-stone-300 px-3 text-xs hover:border-brand-500" aria-label={`Remove ${i.name} from wishlist`}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
