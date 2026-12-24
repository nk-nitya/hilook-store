import { NextResponse } from "next/server";
import { isSameOrigin, jsonError } from "@/lib/http";
import { markOrderPaid } from "@/lib/orders";
import { getCapturedPayment, verifyPaymentSignature } from "@/lib/razorpay";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { verifyPaymentSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Forbidden", 403);
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return jsonError("Please log in.", 401);
  if (!(await rateLimit("verify", 20, 10 * 60, auth.user.id))) return jsonError("Too many requests.", 429);

  const parsed = verifyPaymentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid payment details.");
  const p = parsed.data;

  const db = createAdminClient();
  const { data: order } = await db
    .from("orders")
    .select("id, user_id, razorpay_order_id")
    .eq("id", p.orderId)
    .single();
  if (!order || order.user_id !== auth.user.id || order.razorpay_order_id !== p.razorpay_order_id) {
    return jsonError("Order not found.", 404);
  }

  if (!verifyPaymentSignature(p.razorpay_order_id, p.razorpay_payment_id, p.razorpay_signature)) {
    return jsonError("Payment could not be verified. If money was deducted, it will be refunded automatically.", 400);
  }

  // Only mark the order paid once Razorpay says it has collected the money.
  // If that check fails, the order stays "waiting" and the webhook finishes it.
  let payment = null;
  try {
    payment = await getCapturedPayment(p.razorpay_payment_id, p.razorpay_order_id);
  } catch (e) {
    console.error("payment check", e);
  }
  if (!payment) return NextResponse.json({ ok: true, orderId: order.id, pending: true });

  await markOrderPaid({
    razorpayOrderId: p.razorpay_order_id,
    razorpayPaymentId: p.razorpay_payment_id,
    amountPaise: payment.amount,
    method: payment.method ?? null,
    source: "checkout",
  });
  return NextResponse.json({ ok: true, orderId: order.id });
}
