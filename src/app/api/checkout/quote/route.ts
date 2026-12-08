import { NextResponse } from "next/server";
import { buildQuote } from "@/lib/orders";
import { isSameOrigin, jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { quoteRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Forbidden", 403);
  if (!(await rateLimit("quote", 60, 60))) return jsonError("Too many requests. Please wait a minute.", 429);

  const parsed = quoteRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid request");

  const { items, pincode, paymentMethod } = parsed.data;
  const quote = await buildQuote(items, pincode, paymentMethod);
  return NextResponse.json(quote, { headers: { "Cache-Control": "no-store" } });
}
