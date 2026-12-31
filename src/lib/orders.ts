import "server-only";
import { revalidateTag } from "next/cache";
import { env } from "@/lib/env";
import { TERMS_VERSION } from "@/lib/business";
import { notifyOrder } from "@/lib/email/send";
import { CATALOG_TAG } from "@/lib/supabase/public";
import { createAdminClient } from "@/lib/supabase/server";
import { checkServiceability, createShipment } from "@/lib/shiprocket";
import type { Order, OrderItem } from "@/lib/types";

export type PricedLine = {
  productId: string;
  variantId: string | null;
  name: string;
  variantName: string | null;
  sku: string | null;
  unitPricePaise: number;
  quantity: number;
  weightGrams: number;
};

export type Quote = {
  lines: PricedLine[];
  problems: string[];
  subtotalPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  serviceable: boolean;
  etdDays: number | null;
  codAvailable: boolean;
};

type CartInput = { productId: string; variantId: string | null; quantity: number };

/**
 * Looks up every cart item in the database and uses the database price and
 * stock. Prices sent from the browser are never trusted.
 */
export async function priceCart(items: CartInput[]): Promise<{ lines: PricedLine[]; problems: string[] }> {
  const db = createAdminClient();
  const productIds = [...new Set(items.map((i) => i.productId))];
  const { data: products, error } = await db
    .from("products")
    .select("id, name, sku, price_paise, stock, weight_grams, is_active, product_variants(id, name, sku, price_paise, stock)")
    .in("id", productIds);
  if (error) throw new Error(error.message);

  const lines: PricedLine[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const key = `${item.productId}:${item.variantId ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const product = products?.find((p) => p.id === item.productId);
    if (!product || !product.is_active) {
      problems.push("An item in your cart is no longer available and was skipped.");
      continue;
    }
    const variants = (product.product_variants ?? []) as Array<{
      id: string; name: string; sku: string | null; price_paise: number | null; stock: number;
    }>;
    let variant: (typeof variants)[number] | undefined;
    if (variants.length > 0) {
      variant = variants.find((v) => v.id === item.variantId);
      if (!variant) {
        problems.push(`Please choose an option for ${product.name}.`);
        continue;
      }
    }
    const stock = variant ? variant.stock : product.stock;
    if (stock < item.quantity) {
      problems.push(
        stock === 0
          ? `${product.name} is out of stock.`
          : `Only ${stock} of ${product.name} left.`,
      );
      continue;
    }
    lines.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      name: product.name,
      variantName: variant?.name ?? null,
      sku: variant?.sku ?? product.sku,
      unitPricePaise: variant?.price_paise ?? product.price_paise,
      quantity: item.quantity,
      weightGrams: product.weight_grams,
    });
  }
  return { lines, problems };
}

export async function shippingFor(subtotalPaise: number, weightGrams: number, pincode: string, cod: boolean) {
  let serviceable = true;
  let ratePaise = env.flatShippingPaise();
  let etdDays: number | null = null;

  if (env.shiprocketEnabled()) {
    try {
      const quote = await checkServiceability(pincode, weightGrams, cod);
      serviceable = quote.serviceable;
      ratePaise = quote.ratePaise;
      etdDays = quote.etdDays;
    } catch (e) {
      // If Shiprocket is down, fall back to the flat fee rather than blocking sales.
      console.error("Shiprocket serviceability failed", e);
    }
  }
  const free = env.freeShippingAbovePaise() > 0 && subtotalPaise >= env.freeShippingAbovePaise();
  return { serviceable, shippingPaise: free ? 0 : ratePaise, etdDays };
}

export async function buildQuote(items: CartInput[], pincode: string, paymentMethod: "razorpay" | "cod"): Promise<Quote> {
  const { lines, problems } = await priceCart(items);
  const subtotalPaise = lines.reduce((s, l) => s + l.unitPricePaise * l.quantity, 0);
  const weight = lines.reduce((s, l) => s + l.weightGrams * l.quantity, 0);
  const cod = paymentMethod === "cod";
  const ship = lines.length
    ? await shippingFor(subtotalPaise, weight, pincode, cod)
    : { serviceable: true, shippingPaise: 0, etdDays: null };
  const codFeePaise = cod ? env.codFeePaise() : 0;
  return {
    lines,
    problems,
    subtotalPaise,
    shippingPaise: ship.shippingPaise,
    codFeePaise,
    totalPaise: subtotalPaise + ship.shippingPaise + codFeePaise,
    serviceable: ship.serviceable,
    etdDays: ship.etdDays,
    codAvailable: env.codEnabled(),
  };
}

export type NewOrderInput = {
  quote: Quote;
  paymentMethod: "razorpay" | "cod";
  userId: string | null;
  email: string | null;
  phone: string;
  address: {
    shippingName: string;
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    state: string;
    pincode: string;
  };
  source?: "website" | "whatsapp";
  whatsappWaId?: string | null;
  /** The shopper agreed to the terms just now. */
  termsAccepted?: boolean;
};

const MAX_OPEN_COD_ORDERS = 3;
export const COD_LIMIT_MESSAGE = `You already have ${MAX_OPEN_COD_ORDERS} cash on delivery orders on the way. Please pay online for this one, or wait until one is delivered.`;

/** Stops one person from tying up the stock with many unpaid orders. */
export async function tooManyOpenCodOrders(who: { userId: string } | { waId: string }): Promise<boolean> {
  const query = createAdminClient()
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("payment_method", "cod")
    .in("status", ["pending_payment", "cod_confirmed", "processing", "shipped"]);
  const { count, error } = await ("userId" in who ? query.eq("user_id", who.userId) : query.eq("whatsapp_wa_id", who.waId));
  if (error) console.error("open cod orders", error.message);
  return (count ?? 0) >= MAX_OPEN_COD_ORDERS;
}

/** Saves an order and its items from a server-side quote. Returns null if it could not be saved. */
export async function insertOrder(input: NewOrderInput): Promise<{ id: string; order_number: string } | null> {
  const db = createAdminClient();
  const { quote, address } = input;
  const row = {
    user_id: input.userId,
    email: input.email,
    phone: input.phone,
    status: "pending_payment",
    payment_method: input.paymentMethod,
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
    ...(input.source === "whatsapp" ? { source: "whatsapp", whatsapp_wa_id: input.whatsappWaId ?? null } : {}),
  };
  const consent = input.termsAccepted ? { terms_accepted_at: new Date().toISOString(), terms_version: TERMS_VERSION } : {};
  const save = (r: object) => db.from("orders").insert(r).select("id, order_number").single();
  let { data: order, error } = await save({ ...row, ...consent });
  // PGRST204: migration 0006 has not been run yet. Do not lose the sale over it.
  if (error?.code === "PGRST204") ({ data: order, error } = await save(row));
  if (error || !order) {
    console.error("order insert failed", error);
    return null;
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
    return null;
  }
  return order;
}

/** Confirms a cash-on-delivery order: takes the stock and books the shipment. */
export async function confirmCodOrder(orderId: string): Promise<boolean> {
  const db = createAdminClient();
  const { data: stockOk } = await db.rpc("commit_order_stock", { p_order_id: orderId });
  stockChanged();
  if (stockOk !== true) {
    await db.from("orders").update({ status: "cancelled", admin_note: "Out of stock at checkout" }).eq("id", orderId);
    return false;
  }
  await db.from("orders").update({ status: "cod_confirmed" }).eq("id", orderId);
  await notifyOrder(orderId, { customer: "confirmed", owner: "new_order" });
  await createShipmentForOrder(orderId);
  return true;
}

/** Sends a confirmed order to Shiprocket and saves the shipment ids. Safe to call twice. */
export async function createShipmentForOrder(orderId: string): Promise<{ ok: boolean; message: string }> {
  if (!env.shiprocketEnabled()) return { ok: false, message: "Shiprocket is not set up yet." };
  const db = createAdminClient();
  const { data: order } = await db.from("orders").select("*").eq("id", orderId).single<Order>();
  if (!order) return { ok: false, message: "Order not found." };
  if (order.shiprocket_shipment_id) return { ok: true, message: "Shipment already created." };
  if (!["paid", "cod_confirmed", "processing"].includes(order.status)) {
    return { ok: false, message: "Only paid or confirmed orders can be shipped." };
  }
  const { data: items } = await db.from("order_items").select("*").eq("order_id", orderId);
  try {
    const result = await createShipment(order, (items ?? []) as OrderItem[]);
    await db
      .from("orders")
      .update({
        shiprocket_order_id: result.shiprocketOrderId,
        shiprocket_shipment_id: result.shipmentId,
        status: "processing",
      })
      .eq("id", orderId)
      .is("shiprocket_shipment_id", null);
    return { ok: true, message: "Shipment created in Shiprocket." };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("Shiprocket create failed", message);
    await db.from("orders").update({ admin_note: `Shiprocket: ${message.slice(0, 300)}` }).eq("id", orderId);
    return { ok: false, message };
  }
}

/**
 * Marks an order as paid exactly once, whether the browser or the webhook
 * reports the payment first. Then reduces stock and creates the shipment.
 */
export async function markOrderPaid(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amountPaise?: number;
  method?: string | null;
  source: "checkout" | "webhook";
}): Promise<{ orderId: string | null; alreadyPaid: boolean }> {
  const db = createAdminClient();
  const { data: order } = await db
    .from("orders")
    .select("id, total_paise, status")
    .eq("razorpay_order_id", input.razorpayOrderId)
    .single();
  if (!order) return { orderId: null, alreadyPaid: false };

  await db.from("payments").upsert(
    {
      order_id: order.id,
      razorpay_order_id: input.razorpayOrderId,
      razorpay_payment_id: input.razorpayPaymentId,
      status: "captured",
      method: input.method ?? null,
      amount_paise: input.amountPaise ?? order.total_paise,
      source: input.source,
    },
    { onConflict: "razorpay_payment_id" },
  );

  if (input.amountPaise !== undefined && input.amountPaise !== order.total_paise) {
    await db
      .from("orders")
      .update({ admin_note: `Amount mismatch: paid ${input.amountPaise}, expected ${order.total_paise} paise. Check before shipping.` })
      .eq("id", order.id);
    return { orderId: order.id, alreadyPaid: false };
  }

  // Only the first caller gets a row back here.
  const { data: updated } = await db
    .from("orders")
    .update({ status: "paid", razorpay_payment_id: input.razorpayPaymentId })
    .eq("id", order.id)
    .in("status", ["pending_payment", "payment_failed"])
    .select("id")
    .maybeSingle();

  if (!updated) return { orderId: order.id, alreadyPaid: true };

  const { data: stockOk } = await db.rpc("commit_order_stock", { p_order_id: order.id });
  stockChanged();
  if (stockOk !== true) {
    await db
      .from("orders")
      .update({ admin_note: "Paid, but an item ran out of stock. Contact the customer or refund from Razorpay." })
      .eq("id", order.id);
    await notifyOrder(order.id, { owner: "paid_out_of_stock" });
    return { orderId: order.id, alreadyPaid: false };
  }
  await notifyOrder(order.id, { customer: "confirmed", owner: "new_order" });
  await createShipmentForOrder(order.id);
  return { orderId: order.id, alreadyPaid: false };
}

/** Stock went down: refresh the cached shop pages so "Sold out" shows soon. */
export function stockChanged() {
  try {
    revalidateTag(CATALOG_TAG, "max");
  } catch {
    // outside a request (tests): nothing is cached anyway
  }
}
