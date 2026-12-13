"use client";
import { useSearchParams } from "next/navigation";
import { Filters } from "@/components/filters";
import { ProductGrid } from "@/components/product-card";
import { num, str } from "@/lib/params";
import type { ProductWithImages } from "@/lib/types";

/**
 * Price, stock and sort filters, applied in the browser. The category page
 * itself is then a cached static page that opens instantly, and changing a
 * filter needs no trip to the server.
 */
export function FilteredProducts({ action, products }: { action: string; products: ProductWithImages[] }) {
  const sp = useSearchParams();
  const get = (k: string) => str(sp.get(k) ?? undefined);
  const values = { min: get("min"), max: get("max"), sort: get("sort"), instock: get("instock") };
  const min = num(values.min);
  const max = num(values.max);

  let list = products.filter(
    (p) =>
      (min === undefined || p.price_paise >= Math.round(min * 100)) &&
      (max === undefined || p.price_paise <= Math.round(max * 100)) &&
      (values.instock !== "1" || p.stock > 0),
  );
  if (values.sort === "price-asc") list = [...list].sort((a, b) => a.price_paise - b.price_paise);
  else if (values.sort === "price-desc") list = [...list].sort((a, b) => b.price_paise - a.price_paise);

  return (
    <>
      {/* key: refill the form when the address changes (back button) */}
      <Filters key={sp.toString()} action={action} values={values} />
      <ProductGrid products={list} />
    </>
  );
}

/** Same layout before the filters above wake up, so nothing jumps. */
export function UnfilteredProducts({ action, products }: { action: string; products: ProductWithImages[] }) {
  return (
    <>
      <Filters action={action} values={{}} />
      <ProductGrid products={products} />
    </>
  );
}
