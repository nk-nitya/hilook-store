import Link from "next/link";
import { OPENING_SOON_MESSAGE } from "@/lib/opening-soon";

export function OpeningSoon() {
  return (
    <section className="relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] bg-brand-800 px-6 py-16 text-center text-cream sm:px-12">
      <div aria-hidden className="pattern-craft absolute inset-0 opacity-10" />
      <div className="relative">
        <h1 className="font-display text-4xl">Opening <em className="accent text-gold-light">soon</em></h1>
        <p className="mx-auto mt-4 max-w-md text-cream/80">{OPENING_SOON_MESSAGE}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-light">Keep looking around</Link>
          <Link href="/wishlist" className="rounded-full border border-cream/40 px-6 py-2.5 font-semibold transition hover:bg-white/10">See your wishlist</Link>
        </div>
      </div>
    </section>
  );
}
