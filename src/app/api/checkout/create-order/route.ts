import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { isSameOrigin, jsonError } from "@/lib/http";
import { buildQuote, createShipmentForOrder } from "@/lib/orders";
import { createRazorpayOrder } from "@/lib/razorpay";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { createOrderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Forbidden", 403);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user?.email) return jsonError("Please log in to place your order.", 401);

  if (!(await rateLimit("checkout", 10, 10 * 60, user.id))) {
    return jsonError("Too many attempts. Please wait a few minutes and try again.", 429);
  }

  const parsed = createOrderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Please check your details.");
  const { items, address, paymentMethod } = parsed.data;

  if (paymentMethod === "cod" && !env.codEnabled()) return jsonError("Cash on delivery is not available.");

  // Recalculate everything on the server.
  const quote = await buildQuote(items, address.pincode, paymentMethod);
  if (quote.problems.length > 0) return jsonError(quote.problems.join(" "), 409);
  if (quote.lines.length === 0) return jsonError("Your cart is empty.");
  if (!quote.serviceable) return jsonError("Sorry, we cannot deliver to this pincode yet.");

  const db = createAdminClient();
  const { data: order, error } = await db
    .from("orders")
    .insert({
      user_id: user.id,
      email: user.email,
      phone: address.phone,
      status: "pending_payment",
      payment_method: paymentMethod,
      subtotal_paise: quote.subtotalPaise,
      shipping_paise: quote.shippingPaise,
      cod_fee_paise: quote.codFeePaise,
      total_paise: quote.totalPaise,
      shipping_name: address.shippingName,
      address_line1: address.addressLine1,
      address_line2: address.addressLine2 || null,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    })
    .select("id, order_number")
    .single();
  if (error || !order) {
    console.error("order insert failed", error);
    return jsonError("Could not create your order. Please try again.", 500);
  }

  const { error: itemsError } = await db.from("order_items").insert(
    quote.lines.map((l) => ({
      order_id: order.id,
      product_id: l.productId,
      variant_id: l.variantId,
      name: l.name,
      variant_name: l.variantName,
      sku: l.sku,
      unit_price_paise: l.unitPricePaise,
      quantity: l.quantity,
      weight_grams: l.weightGrams,
    })),
  );
  if (itemsError) {
    console.error("order items insert failed", itemsError);
    await db.from("orders").delete().eq("id", order.id);
    return jsonError("Could not create your order. Please try again.", 500);
  }

  // Save name and phone on the profile for next time.
  await db.from("profiles").update({ full_name: address.shippingName, phone: address.phone }).eq("id", user.id);

  if (paymentMethod === "cod") {
    const { data: stockOk } = await db.rpc("commit_order_stock", { p_order_id: order.id });
    if (stockOk !== true) {
      await db.from("orders").update({ status: "cancelled", admin_note: "Out of stock at checkout" }).eq("id", order.id);
      return jsonError("Sorry, an item just went out of stock.", 409);
    }
    await db.from("orders").update({ status: "cod_confirmed" }).eq("id", order.id);
    await createShipmentForOrder(order.id);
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
        prefill: { name: address.shippingName, email: user.email, contact: address.phone },
      },
    });
  } catch (e) {
    console.error(e);
    await db.from("orders").update({ status: "payment_failed", admin_note: "Could not start Razorpay payment" }).eq("id", order.id);
    return jsonError("Could not start the payment. Please try again.", 502);
  }
}
