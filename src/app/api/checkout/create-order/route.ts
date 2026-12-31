import { NextResponse } from "next/server";
import { adminStatus } from "@/lib/auth";
import { env } from "@/lib/env";
import { isSameOrigin, jsonError } from "@/lib/http";
import { OPENING_SOON_MESSAGE } from "@/lib/opening-soon";
import { buildQuote, COD_LIMIT_MESSAGE, confirmCodOrder, insertOrder, tooManyOpenCodOrders } from "@/lib/orders";
import { createRazorpayOrder } from "@/lib/razorpay";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { createOrderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Forbidden", 403);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return jsonError("Please log in to place your order.", 401);
  if (!env.shopOpen() && (await adminStatus()) !== "ok") return jsonError(OPENING_SOON_MESSAGE, 403);

  if (!(await rateLimit("checkout", 10, 10 * 60, user.id))) {
    return jsonError("Too many attempts. Please wait a few minutes and try again.", 429);
  }

  const parsed = createOrderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Please check your details.");
  const { items, address, paymentMethod } = parsed.data;
  // Shoppers who log in by mobile number give an email for order updates at checkout.
  const email = user.email || parsed.data.contactEmail || "";
  if (!email) return jsonError("Please enter your email for order updates.");

  if (paymentMethod === "cod" && !env.codEnabled()) return jsonError("Cash on delivery is not available.");

  if (paymentMethod === "cod" && (await tooManyOpenCodOrders({ userId: user.id }))) return jsonError(COD_LIMIT_MESSAGE, 409);

  // Recalculate everything on the server.
  const quote = await buildQuote(items, address.pincode, paymentMethod);
  if (quote.problems.length > 0) return jsonError(quote.problems.join(" "), 409);
  if (quote.lines.length === 0) return jsonError("Your cart is empty.");
  if (!quote.serviceable) return jsonError("Sorry, we cannot deliver to this pincode yet.");

  const order = await insertOrder({
    quote,
    paymentMethod,
    userId: user.id,
    email,
    phone: address.phone,
    address,
    termsAccepted: true,
  });
  if (!order) return jsonError("Could not create your order. Please try again.", 500);

  const db = createAdminClient();
  // Save name and phone on the profile for next time.
  await db
    .from("profiles")
    .update({ full_name: address.shippingName, phone: address.phone, ...(user.email ? {} : { email }) })
    .eq("id", user.id);

  if (paymentMethod === "cod") {
    if (!(await confirmCodOrder(order.id))) return jsonError("Sorry, an item just went out of stock.", 409);
    return NextResponse.json({ orderId: order.id, mode: "cod" });
  }

  try {
    const rzp = await createRazorpayOrder({
      amountPaise: quote.totalPaise,
      receipt: order.order_number,
      notes: { order_id: order.id, order_number: order.order_number },
    });
    await db.from("orders").update({ razorpay_order_id: rzp.id }).eq("id", order.id);
    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      mode: "razorpay",
      razorpay: {
        key: env.razorpayKeyId(),
        orderId: rzp.id,
        amount: rzp.amount,
        currency: rzp.currency,
        name: env.storeName(),
        prefill: { name: address.shippingName, email, contact: address.phone },
      },
    });
  } catch (e) {
    console.error(e);
    await db.from("orders").update({ status: "payment_failed", admin_note: "Could not start Razorpay payment" }).eq("id", order.id);
    return jsonError("Could not start the payment. Please try again.", 502);
  }
}
