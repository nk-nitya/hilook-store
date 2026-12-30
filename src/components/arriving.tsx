import Link from "next/link";
import type { CategoryNode } from "@/lib/types";
import { SoonLabel } from "./prebook";
import { ProductImage } from "./product-image";
import { SectionHeading } from "./section-heading";
import { StitchedMotif } from "./stitched-motif";

/** "Crochet Toys" under Crochet reads better as just "Toys". */
export const listOf = (c: CategoryNode) =>
  c.children.map((k) => (k.name.startsWith(`${c.name} `) ? k.name.slice(c.name.length + 1) : k.name)).join(", ");
const span = (i: number, n: number) => (n === 5 ? (i < 3 ? "lg:col-span-2" : "lg:col-span-3") : "lg:col-span-2");

export function Arriving({ tree, look }: { tree: CategoryNode[]; look: string }) {
  if (!tree.length) return null;
  const n = tree.length;
  return (
    <section>
      <SectionHeading
        eyebrow="Coming soon"
        title={look === "a" ? "Still on the *embroidery hoop*" : look === "b" ? "Wrapped up, *opening soon*" : "A little *sneak peek*"}
      />
      <div className={`grid ${look === "a" ? "grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-5" : "grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6"}`}>
        {tree.map((c, i) => {
          const odd = n % 2 === 1 && i === 0 ? "col-span-2" : "";
          if (look === "a")
            return (
              <Link key={c.id} href={`/category/${c.slug}`} data-reveal className={`group text-center ${odd} lg:col-span-1`}>
                <span className="hoop mx-auto block w-full max-w-[230px]">
                  <StitchedMotif slug={c.slug} className="w-[86%]" />
                </span>
                <span className="mt-4 block font-display text-xl leading-tight">{c.name}</span>
                <span className="mx-auto mt-1 block max-w-[15rem] text-sm text-muted">{listOf(c)}</span>
              </Link>
            );
          if (look === "b")
            return (
              <Link key={c.id} href={`/category/${c.slug}`} data-reveal className={`gift group relative block h-60 overflow-hidden rounded-[1.5rem] sm:h-72 ${odd} ${span(i, n)} ${i % 2 ? "gift-light" : "gift-dark"}`}>
                <span aria-hidden className={`absolute inset-0 ${i % 2 ? "pattern-jaali-light" : "pattern-jaali opacity-30"}`} />
                <span aria-hidden className="ribbon-v" /><span aria-hidden className="ribbon-h" />
                <svg aria-hidden viewBox="0 0 120 70" className="bow">
                  <path d="M58 34C40 4 8 2 8 22s28 24 50 14ZM62 34C80 4 112 2 112 22S84 46 62 36Z" />
                  <path d="M56 38 34 68l12-3 6 5 10-30ZM64 38l22 30-12-3-6 5-10-30Z" />
                  <path className="fold" d="M52 32C40 18 24 12 18 20M68 32c12-14 28-20 34-12" />
                  <rect x="51" y="26" width="18" height="17" rx="6" />
                </svg>
                <span className="gift-tag">
                  <span className="block font-display text-lg leading-tight sm:text-xl">{c.name}</span>
                  <span className="mt-1 block text-xs text-muted">Coming soon</span>
                </span>
              </Link>
            );
          return (
            <Link key={c.id} href={`/category/${c.slug}`} data-reveal className={`group relative block h-60 overflow-hidden rounded-[1.5rem] bg-sand sm:h-72 ${odd} ${span(i, n)}`}>
              <span className="absolute inset-0 scale-110 blur-[7px] transition duration-700 group-hover:blur-[3px]"><ProductImage src={c.image_url} alt="" className="h-full w-full" /></span>
              <span aria-hidden className="absolute inset-0 bg-brand-800/55" />
              <span aria-hidden className="pattern-jaali absolute inset-0 opacity-60" />
              <span className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-cream">
                <span className="font-display text-2xl leading-tight sm:text-3xl">{c.name}</span>
                <span className="mt-2 mb-4 text-sm text-cream/80">{listOf(c)}</span>
                <SoonLabel />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
