import { NextResponse } from "next/server";
import { getShopCategories, getSoonCategories, listProducts } from "@/lib/catalog";
import { jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

/** Live search suggestions for the navbar search box. */
export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ products: [], categories: [] });
  if (!(await rateLimit("suggest", 120, 60))) return jsonError("Too many requests. Please wait a minute.", 429);

  const needle = q.toLowerCase();
  const [products, shop, soon] = await Promise.all([listProducts({ q, limit: 6 }), getShopCategories(), getSoonCategories()]);
  return NextResponse.json(
    {
      products: products.map((p) => ({
        slug: p.slug,
        name: p.name,
        image: p.product_images[0]?.url ?? null,
        pricePaise: p.price_paise,
      })),
      categories: [...shop, ...soon.map((c) => ({ ...c, name: `${c.name} (coming soon)` }))]
        .filter((c) => c.name.toLowerCase().includes(needle))
        .slice(0, 4)
        .map((c) => ({ slug: c.slug, name: c.name })),
    },
    { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } },
  );
}
