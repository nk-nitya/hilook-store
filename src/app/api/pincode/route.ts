import { NextResponse } from "next/server";
import { shippingFor } from "@/lib/orders";
import { jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { pincodeSchema } from "@/lib/validation";
import { z } from "zod";

const schema = z.object({
  pincode: pincodeSchema,
  weight: z.coerce.number().int().min(1).max(100_000).default(500),
});

export async function GET(request: Request) {
  if (!(await rateLimit("pincode", 30, 60))) return jsonError("Too many requests. Please wait a minute.", 429);
  const url = new URL(request.url);
  const parsed = schema.safeParse({
    pincode: url.searchParams.get("pincode") ?? "",
    weight: url.searchParams.get("weight") ?? undefined,
  });
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid pincode");
  const result = await shippingFor(0, parsed.data.weight, parsed.data.pincode, false);
  return NextResponse.json(
    { serviceable: result.serviceable, etdDays: result.etdDays },
    { headers: { "Cache-Control": "no-store" } },
  );
}
