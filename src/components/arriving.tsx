import Link from "next/link";
import type { CategoryNode } from "@/lib/types";
import { SoonLabel } from "./prebook";
import { ProductImage } from "./product-image";
import { SectionHeading } from "./section-heading";

/** "Crochet Toys" under Crochet reads better as just "Toys". */
const listOf = (c: CategoryNode) =>
  c.children.map((k) => (k.name.startsWith(`${c.name} `) ? k.name.slice(c.name.length + 1) : k.name)).join(", ");

/** Colours borrowed from the crafts themselves. */
const CRAFT_TINTS: Record<string, string> = {
  handicrafts: "#8f4526", // terracotta
  crochet: "#2c3f6b", // indigo-dyed yarn
  purses: "#7d2340", // madder red
  accessories: "#245048", // peacock green
  "home-furnishing": "#7a5210", // turmeric
};

/**
 * A category picture blurred behind a coloured lattice, so it hints at what is
 * coming without looking like a product on sale. Fills its (relative) parent.
 */
export function VeiledPicture({ src, slug }: { src: string | null; slug: string }) {
  return (
    <span aria-hidden className="absolute inset-0">
      {src && (
        <span className="absolute inset-0 scale-110 blur-[7px] transition duration-700 group-hover:blur-[3px]">
          <ProductImage src={src} alt="" className="h-full w-full" />
        </span>
      )}
      <span className="absolute inset-0 opacity-85" style={{ backgroundColor: CRAFT_TINTS[slug] ?? "var(--color-brand-800)" }} />
      <span className="pattern-jaali absolute inset-0 opacity-60" />
    </span>
  );
}

/** Home page: main categories that have nothing to buy yet. */
export function Arriving({ tree }: { tree: CategoryNode[] }) {
  const n = tree.length;
  if (!n) return null;
  // six columns on a computer: rows of three, with the last row stretched to fill
  const rest = n % 3;
  const span = (i: number) => (rest && i >= n - rest ? (rest === 1 ? "lg:col-span-6" : "lg:col-span-3") : "lg:col-span-2");
  return (
    <section id="coming-soon" className="scroll-mt-40">
      <SectionHeading eyebrow="Coming soon" title="A little *sneak peek*" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
        {tree.map((c, i) => (
          <Link
            key={c.id}
            href={`/category/${c.slug}`}
            data-reveal
            className={`group relative block h-60 overflow-hidden rounded-[1.5rem] bg-sand sm:h-72 ${n % 2 && i === 0 ? "col-span-2" : ""} ${span(i)}`}
          >
            <VeiledPicture src={c.image_url} slug={c.slug} />
            <span className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-cream sm:p-5">
              <span className="font-display text-2xl leading-tight sm:text-3xl">{c.name}</span>
              <span className="mt-2 mb-4 text-sm text-cream/85">{listOf(c)}</span>
              <SoonLabel />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
