import Link from "next/link";
import { env } from "@/lib/env";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted sm:grid-cols-3">
        <div>
          <p className="font-serif text-lg text-brand-700">{env.storeName()}</p>
          <p className="mt-2">Handpicked sarees, jewellery, home décor and handmade crafts, delivered across India.</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-ink">Help</p>
          <Link href="/policies/shipping">Shipping policy</Link>
          <Link href="/policies/refunds">Returns and refunds</Link>
          <Link href="/policies/contact">Contact us</Link>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-ink">Legal</p>
          <Link href="/policies/terms">Terms and conditions</Link>
          <Link href="/policies/privacy">Privacy policy</Link>
        </div>
      </div>
      <p className="pb-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} {env.storeName()}. Secure payments by Razorpay.
      </p>
    </footer>
  );
}
