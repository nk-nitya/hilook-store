import Link from "next/link";
import { VeiledPicture } from "@/components/arriving";
import { SoonLabel } from "@/components/prebook";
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

      <div className="relative flex min-h-[420px] items-center overflow-hidden rounded-[2rem] bg-brand-700 px-6 py-14 text-center text-cream sm:px-12">
        <VeiledPicture src={category.image_url} slug={root.slug} />
        <div className="relative mx-auto max-w-3xl">
          <SoonLabel />
          <h1 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">{category.name} <em className="accent text-gold-light">on the way</em></h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-cream/85">These are coming to Hi-Look. They will appear on this page when they are ready to buy.</p>
          {others.length > 0 && root.id === category.id && (
            <ul className="mt-6 flex flex-wrap justify-center gap-2 text-sm" role="list">
              {others.map((c) => <li key={c.id} className="rounded-full border border-dashed border-gold-light/70 bg-brand-900/30 px-4 py-1.5">{c.name}</li>)}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {shop.slice(0, 2).map((c, i) => <Link key={c.id} href={`/category/${c.slug}`} className={i ? "btn-ghost-light" : "btn-light"}>Shop {c.name.toLowerCase()}</Link>)}
          </div>
        </div>
      </div>
    </div>
  );
}
