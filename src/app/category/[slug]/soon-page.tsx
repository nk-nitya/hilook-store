import Link from "next/link";
import { SoonLabel } from "@/components/prebook";
import { StitchedMotif } from "@/components/stitched-motif";
import type { Category, CategoryNode } from "@/lib/types";

/** Shown for a category that has nothing to buy yet. */
export function SoonPage({ category, root, others, shop }: { category: Category; root: Category; others: Category[]; shop: CategoryNode[] }) {
  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <span aria-hidden>/</span>
        {root.id !== category.id && (
          <>
            <Link href={`/category/${root.slug}`} className="hover:text-brand-700">{root.name}</Link>
            <span aria-hidden>/</span>
          </>
        )}
        <span className="text-ink">{category.name}</span>
      </nav>

      <div className="relative overflow-hidden rounded-[2rem] bg-sand px-6 py-12 sm:px-12">
        <div aria-hidden className="pattern-jaali-light absolute inset-0 [mask-image:linear-gradient(90deg,black_30%,transparent_60%)]" />
        <div className="relative mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[320px_1fr] md:gap-16">
          <span className="hoop mx-auto w-full max-w-[250px] md:max-w-none"><StitchedMotif slug={root.slug} className="w-[86%]" /></span>
          <div>
            <SoonLabel />
            <h1 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">{category.name} <em className="accent text-brand-600">on the way</em></h1>
            <p className="mt-4 max-w-md text-lg text-muted">These are coming to Hi-Look. They will appear on this page when they are ready to buy.</p>
            {others.length > 0 && root.id === category.id && (
              <ul className="mt-6 flex flex-wrap gap-2 text-sm" role="list">
                {others.map((c) => <li key={c.id} className="rounded-full border border-dashed border-brand-300 bg-cream/70 px-4 py-1.5">{c.name}</li>)}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {shop.slice(0, 2).map((c, i) => <Link key={c.id} href={`/category/${c.slug}`} className={i ? "btn-outline" : "btn"}>Shop {c.name.toLowerCase()}</Link>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
