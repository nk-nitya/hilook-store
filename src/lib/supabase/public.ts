import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/** Tag on every cached catalogue read. Admin changes and new orders refresh it. */
export const CATALOG_TAG = "catalog";

/** Seconds a cached catalogue read is reused before it is fetched again. */
export const CATALOG_REVALIDATE = 300;

/**
 * Read-only Supabase client for public shop data (products, categories).
 * It sends no login cookies, so its answers are the same for every visitor and
 * Next.js can keep them in its data cache. That lets shop pages be built once
 * and served instantly instead of asking Supabase (in Mumbai) on every visit.
 *
 * `fresh: true` skips the cache, for things like search that change per query.
 */
export function createPublicClient({ fresh = false }: { fresh?: boolean } = {}) {
  return createClient(env.supabaseUrl(), env.supabasePublishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fresh
          ? fetch(input, { ...init, cache: "no-store" })
          : fetch(input, { ...init, next: { revalidate: CATALOG_REVALIDATE, tags: [CATALOG_TAG] } }),
    },
  });
}
