"use client";
import type { WishlistItem } from "@/lib/types";
import { HeartIcon } from "./icons";
import { useWishlist } from "./wishlist-provider";

export function WishlistButton({ item, variant = "icon" }: { item: WishlistItem; variant?: "icon" | "full" }) {
  const { has, toggle } = useWishlist();
  const saved = has(item.productId);
  const label = saved ? "Remove from wishlist" : "Add to wishlist";
  if (variant === "full") {
    return (
      <button type="button" onClick={() => toggle(item)} className="btn-outline w-full sm:w-auto" aria-pressed={saved}>
        <HeartIcon filled={saved} className="h-5 w-5" />
        {saved ? "Saved to wishlist" : "Add to wishlist"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => toggle(item)}
      aria-label={label}
      aria-pressed={saved}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 ${saved ? "text-brand-600" : "text-ink"}`}
    >
      <HeartIcon filled={saved} className="h-5 w-5" />
    </button>
  );
}
