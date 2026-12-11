"use client";
import { useState } from "react";
import type { WishlistItem } from "@/lib/types";
import { HeartIcon } from "./icons";
import { useWishlist } from "./wishlist-provider";

/** Tiny gold sparks that fly out when an item is saved. */
function Burst() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <span
          key={r}
          className="absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-gold"
          style={{ "--r": `${r}deg`, animation: "burst .6s var(--ease-out-soft) forwards" } as React.CSSProperties}
        />
      ))}
    </span>
  );
}

export function WishlistButton({ item, variant = "icon" }: { item: WishlistItem; variant?: "icon" | "full" }) {
  const { has, toggle } = useWishlist();
  const [pops, setPops] = useState(0);
  const saved = has(item.productId);
  const label = saved ? "Remove from wishlist" : "Add to wishlist";
  const onClick = () => {
    if (!saved) setPops((p) => p + 1);
    toggle(item);
  };
  if (variant === "full") {
    return (
      <button type="button" onClick={onClick} className="btn-outline w-full sm:w-auto" aria-pressed={saved}>
        <span className="relative">
          <HeartIcon key={pops} filled={saved} className={`h-5 w-5 ${pops ? "animate-heart" : ""}`} />
          {saved && pops > 0 && <Burst key={`b${pops}`} />}
        </span>
        {saved ? "Saved to wishlist" : "Add to wishlist"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={saved}
      title={label}
      className={`relative grid h-9 w-9 place-items-center rounded-full bg-white/85 shadow-md shadow-brand-900/10 backdrop-blur transition duration-300 hover:scale-110 ${saved ? "text-brand-600" : "text-ink"}`}
    >
      <HeartIcon key={pops} filled={saved} className={`h-5 w-5 ${pops ? "animate-heart" : ""}`} />
      {saved && pops > 0 && <Burst key={`b${pops}`} />}
    </button>
  );
}
