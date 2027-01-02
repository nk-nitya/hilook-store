import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { normalizeSupabaseUrl } from "@/lib/supabase-url";

export const dynamic = "force-dynamic";

/**
 * Setup check: open /api/health to see whether the website can read the
 * catalogue from Supabase. Visitors only see whether it works. The details
 * are for admins, and go to the Vercel logs when something is wrong (then
 * nobody can log in to see them here). Never shows any key.
 */
export async function GET() {
  if (!(await rateLimit("health", 20, 60).catch(() => true))) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const url = normalizeSupabaseUrl(raw);
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  const secret = process.env.SUPABASE_SECRET_KEY ?? "";
  const keyKind = (k: string) =>
    !k ? "missing" : k.startsWith("sb_publishable_") ? "publishable key" : k.startsWith("sb_secret_") ? "secret key" : k.startsWith("eyJ") ? "legacy JWT key" : "unrecognised";

  const result: Record<string, unknown> = {
    supabaseProject: url ? url.replace(/^https?:\/\//, "") : "missing",
    supabaseUrlNeededFixing: Boolean(raw) && raw.trim() !== url,
    publicKey: keyKind(key),
    secretKey: keyKind(secret),
  };

  try {
    const db = await createClient();
    const [cats, prods] = await Promise.all([
      db.from("categories").select("id", { count: "exact" }).limit(1),
      db.from("products").select("id", { count: "exact" }).limit(1),
    ]);
    result.publicRead = {
      categories: cats.error ? `ERROR ${cats.error.code ?? ""}: ${cats.error.message}` : cats.count,
      products: prods.error ? `ERROR ${prods.error.code ?? ""}: ${prods.error.message}` : prods.count,
    };
  } catch (e) {
    result.publicRead = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
  }

  try {
    const admin = createAdminClient();
    const prods = await admin.from("products").select("id", { count: "exact" }).limit(1);
    result.serverRead = prods.error ? `ERROR ${prods.error.code ?? ""}: ${prods.error.message}` : prods.count;
  } catch (e) {
    result.serverRead = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
  }

  const details = JSON.stringify(result);
  const ok = !details.includes("ERROR") && !details.includes("missing");
  if (!ok) console.error("health check", details);
  const admin = await isAdmin().catch(() => false);
  return NextResponse.json(admin ? { ok, ...result } : { ok }, { headers: { "Cache-Control": "no-store" } });
}
