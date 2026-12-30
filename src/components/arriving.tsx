import Link from "next/link";
import type { CategoryNode } from "@/lib/types";
import { SoonLabel } from "./prebook";
import { SectionHeading } from "./section-heading";

/** "Crochet Toys" under Crochet reads better as just "Toys". */
const listOf = (c: CategoryNode) =>
  c.children.map((k) => (k.name.startsWith(`${c.name} `) ? k.name.slice(c.name.length + 1) : k.name)).join(", ");

/** Embroidery on burgundy or crochet flowers on gold: the backdrop for a coming soon category. Fills its (relative) parent. */
export function CraftTile({ crochet = false }: { crochet?: boolean }) {
  return (
    <span aria-hidden className={`craft-tile absolute inset-0 ${crochet ? "is-crochet" : ""}`}>
      <span className="craft-tile-motif absolute inset-0" />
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
            className={`soon-tile group relative block h-60 overflow-hidden rounded-[1.5rem] bg-sand sm:h-72 ${n % 2 && i === 0 ? "col-span-2" : ""} ${span(i)}`}
          >
            <CraftTile crochet={i % 2 === 1} />
            <span className={`absolute inset-0 flex flex-col items-center justify-center p-4 text-center sm:p-5 ${i % 2 === 1 ? "text-brand-800" : "text-(--tile-ink)"}`}>
              <span className="font-display text-2xl leading-tight sm:text-3xl">{c.name}</span>
              <span className="mt-2 mb-4 text-sm opacity-85">{listOf(c)}</span>
              <SoonLabel />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
