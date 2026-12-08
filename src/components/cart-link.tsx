"use client";
import Link from "next/link";
import { useCart } from "./cart-provider";

export function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="relative inline-flex items-center gap-1 hover:text-brand-700" aria-label={`Cart, ${count} items`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M6 7h12l-1 13H7L6 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-2 -top-1 rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">{count}</span>
      )}
    </Link>
  );
}
