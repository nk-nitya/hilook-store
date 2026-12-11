"use client";
import Link from "next/link";
import { useCart } from "../cart-provider";
import { BagIcon, HeartIcon } from "../icons";
import { useWishlist } from "../wishlist-provider";

function Count({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    // key={n} replays the little bounce every time the count changes
    <span key={n} className="animate-bump absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white ring-2 ring-cream">
      {n > 99 ? "99+" : n}
    </span>
  );
}

const iconLink = "relative grid h-10 w-10 place-items-center rounded-full transition duration-300 hover:-translate-y-0.5 hover:bg-sand hover:text-brand-700";

export function CartIcon() {
  const { count } = useCart();
  return (
    <Link href="/cart" className={iconLink} aria-label={`Cart, ${count} items`} title="Cart">
      <BagIcon />
      <Count n={count} />
    </Link>
  );
}

export function WishlistIcon() {
  const { items } = useWishlist();
  return (
    <Link href="/wishlist" className={iconLink} aria-label={`Wishlist, ${items.length} items`} title="Wishlist">
      <HeartIcon />
      <Count n={items.length} />
    </Link>
  );
}
