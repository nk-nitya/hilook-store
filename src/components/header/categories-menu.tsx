"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { photoPosition } from "@/lib/showcase";
import type { CategoryNode } from "@/lib/types";
import { VeiledPicture } from "../arriving";
import { ChevronDown, ChevronRight } from "../icons";
import { SoonLabel } from "../prebook";
import { ProductImage } from "../product-image";

/**
 * "Categories" in the navbar. Opens on hover (desktop) or click/tap, like a
 * department menu: main categories on the left, the chosen one's
 * sub-categories on the right. Categories with nothing to buy yet come last,
 * marked "Coming soon".
 */
export function CategoriesMenu({ tree, soon }: { tree: CategoryNode[]; soon: CategoryNode[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  if (tree.length === 0) return null;
  const all = [...tree, ...soon];
  const index = Math.min(active, all.length - 1);
  const current = all[index];
  const isSoon = index >= tree.length;

  return (
    <div ref={root} onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="categories-panel"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 rounded-full px-3 py-2 hover:bg-sand hover:text-brand-700 ${open ? "bg-sand text-brand-700" : ""}`}
      >
        Categories <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        id="categories-panel"
        hidden={!open}
        className="absolute inset-x-0 top-full animate-[fade-up_.35s_var(--ease-out-soft)] border-y border-sand bg-white shadow-2xl shadow-brand-900/10"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[260px_1fr] gap-0">
          <ul className="border-r border-stone-200 bg-cream/60 py-3" role="list">
            {all.map((c, i) => (
              <li key={c.id} className={i === tree.length ? "mt-2 border-t border-sand pt-2" : ""}>
                <Link
                  href={`/category/${c.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between px-5 py-2.5 text-[15px] ${i === index ? "bg-white font-semibold text-brand-700" : "text-ink hover:text-brand-700"}`}
                >
                  {c.name}
                  {i < tree.length ? <ChevronRight className="h-4 w-4 opacity-60" /> : <span className="rounded-full bg-gold-light px-2 py-0.5 text-[11px] font-semibold text-brand-800">Soon</span>}
                </Link>
              </li>
            ))}
          </ul>

          <div className="p-6">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <div>
                <p className="font-display text-2xl">{current.name}</p>
                {(isSoon || current.description) && (
                  <p className="mt-1 text-sm text-muted">{isSoon ? "Coming to the shop soon." : current.description}</p>
                )}
              </div>
              <Link href={`/category/${current.slug}`} onClick={() => setOpen(false)} className="shrink-0 text-sm font-semibold text-brand-700 hover:underline">
                {isSoon ? "See what is coming" : `Shop all ${current.name}`} →
              </Link>
            </div>
            {isSoon ? (
              <div className="flex items-center gap-8">
                <Link href={`/category/${current.slug}`} onClick={() => setOpen(false)} aria-label={`${current.name}, coming soon`} className="group relative block h-44 w-72 shrink-0 overflow-hidden rounded-2xl bg-sand">
                  <VeiledPicture src={current.image_url} slug={current.slug} />
                  <span className="absolute inset-0 grid place-items-center"><SoonLabel /></span>
                </Link>
                <ul className="space-y-2 text-[15px]" role="list">
                  {current.children.map((s) => <li key={s.id}>{s.name}</li>)}
                </ul>
              </div>
            ) : current.children.length > 0 ? (
              <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4" role="list">
                {current.children.map((s) => (
                  <li key={s.id}>
                    <Link href={`/category/${s.slug}`} onClick={() => setOpen(false)} className="group flex items-center gap-3 rounded-xl p-2 hover:bg-cream">
                      <span className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                        <ProductImage src={s.image_url} position={photoPosition(s.image_url)} alt="" className="h-full w-full transition group-hover:scale-105" />
                      </span>
                      <span className="text-sm font-medium group-hover:text-brand-700">{s.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Link href={`/category/${current.slug}`} onClick={() => setOpen(false)} className="block h-40 w-40 overflow-hidden rounded-xl bg-sand">
                <ProductImage src={current.image_url} position={photoPosition(current.image_url)} alt={current.name} className="h-full w-full" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
