"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { formatINR } from "@/lib/format";
import { SearchIcon } from "../icons";
import { ProductImage } from "../product-image";

type Suggest = {
  products: { slug: string; name: string; image: string | null; pricePaise: number }[];
  categories: { slug: string; name: string }[];
};

const POPULAR = ["Silk saree", "Jhumkas", "Cushion cover", "Crochet", "Potli bag", "Brass diya"];
/** Words that roll through the empty search bar, one by one. */
const ROLLING = ["sarees", "jhumkas", "cushion covers", "crochet throws", "potli bags", "bangles", "brass diyas", "lipsticks", "razais"];

/** "Search for 'sarees'" where the word slides up and is replaced every 2.2 seconds. */
function RollingPlaceholder() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => n + 1), 2200);
    return () => clearInterval(t);
  }, []);
  const word = (n: number) => ROLLING[((n % ROLLING.length) + ROLLING.length) % ROLLING.length];
  return (
    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-5 flex items-center overflow-hidden text-sm text-stone-400">
      Search for&nbsp;
      <span className="relative inline-block h-5 min-w-28 overflow-hidden">
        {i > 0 && (
          <span key={`out-${i}`} className="absolute inset-0 animate-[roll-out_.45s_var(--ease-out-soft)_forwards] whitespace-nowrap">
            &ldquo;{word(i - 1)}&rdquo;
          </span>
        )}
        <span key={`in-${i}`} className={`absolute inset-0 whitespace-nowrap text-ink/60 ${i > 0 ? "animate-[roll-in_.45s_var(--ease-out-soft)_both]" : ""}`}>
          &ldquo;{word(i)}&rdquo;
        </span>
      </span>
    </span>
  );
}

/** Search with live suggestions. Still works as a plain form without JavaScript. */
export function SearchBox() {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Suggest | null>(null);
  const [cursor, setCursor] = useState(-1);
  const root = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (res.ok) setData(await res.json());
      } catch {
        // typing again cancels the previous request
      }
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const showing = q.trim().length >= 2 ? data : null;
  const links = showing
    ? [...showing.categories.map((c) => `/category/${c.slug}`), ...showing.products.map((p) => `/product/${p.slug}`)]
    : POPULAR.map((p) => `/search?q=${encodeURIComponent(p)}`);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <form
      ref={root}
      action="/search"
      role="search"
      className="relative"
      onSubmit={(e) => {
        if (cursor >= 0 && links[cursor]) {
          e.preventDefault();
          go(links[cursor]);
        } else {
          setOpen(false);
        }
      }}
    >
      <label htmlFor={id} className="sr-only">Search products</label>
      <input
        id={id}
        name="q"
        type="search"
        value={q}
        autoComplete="off"
        placeholder="Search sarees, jhumkas, cushion covers..."
        aria-label="Search products"
        onChange={(e) => {
          setQ(e.target.value);
          setCursor(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setCursor((c) => Math.min(links.length - 1, c + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setCursor((c) => Math.max(-1, c - 1));
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        className="w-full rounded-full border border-sand bg-white/80 py-2.5 pr-12 pl-5 text-sm shadow-inner shadow-brand-900/5 transition outline-none placeholder:text-transparent focus:border-gold focus:bg-white focus:ring-4 focus:ring-gold/15"
      />
      {q === "" && <RollingPlaceholder />}
      <button aria-label="Search" className="absolute top-1/2 right-1.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-brand-600 text-white transition hover:scale-105 hover:bg-brand-700">
        <SearchIcon className="h-4 w-4" />
      </button>

      {open && (
        <div id={`${id}-list`} className="absolute inset-x-0 top-full z-50 mt-2 animate-[fade-up_.3s_var(--ease-out-soft)] overflow-hidden rounded-2xl border border-sand bg-white shadow-2xl shadow-brand-900/10">
          {!showing ? (
            <div className="p-4">
              <p className="eyebrow mb-2">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((p, i) => (
                  <Link key={p} href={links[i]} onClick={() => setOpen(false)} className={`rounded-full border px-3 py-1 text-sm hover:border-brand-500 hover:text-brand-700 ${cursor === i ? "border-brand-500 text-brand-700" : "border-stone-200"}`}>
                    {p}
                  </Link>
                ))}
              </div>
            </div>
          ) : showing.products.length === 0 && showing.categories.length === 0 ? (
            <p className="p-4 text-sm text-muted">No matches yet. Press Enter to search all products.</p>
          ) : (
            <ul className="max-h-[70vh] overflow-y-auto py-2" role="listbox">
              {showing.categories.map((c, i) => (
                <li key={c.slug} role="option" aria-selected={cursor === i}>
                  <Link href={links[i]} onClick={() => setOpen(false)} className={`flex items-center gap-2 px-4 py-2 text-sm hover:bg-cream ${cursor === i ? "bg-cream" : ""}`}>
                    <SearchIcon className="h-4 w-4 text-muted" /> <span>in <b>{c.name}</b></span>
                  </Link>
                </li>
              ))}
              {showing.products.map((p, j) => {
                const i = showing.categories.length + j;
                return (
                  <li key={p.slug} role="option" aria-selected={cursor === i}>
                    <Link href={links[i]} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-4 py-2 hover:bg-cream ${cursor === i ? "bg-cream" : ""}`}>
                      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-sand">
                        <ProductImage src={p.image} alt="" className="h-full w-full" />
                      </span>
                      <span className="flex-1 text-sm">{p.name}</span>
                      <span className="text-sm font-semibold">{formatINR(p.pricePaise)}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <button className="w-full px-4 py-2 text-left text-sm font-semibold text-brand-700 hover:bg-cream">
                  See all results for “{q.trim()}”
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
