import "server-only";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/server";

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/**
 * Returns true if the request is allowed. Counts hits per key in the
 * database, so it works across Vercel's serverless instances.
 */
export async function rateLimit(name: string, limit: number, windowSeconds: number, id?: string) {
  const key = `${name}:${id ?? (await clientIp())}`;
  const { data, error } = await createAdminClient().rpc("rate_limit_hit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("rate limit check failed", error.message);
    return true; // Do not lock customers out if the check itself fails.
  }
  return data === true;
}
