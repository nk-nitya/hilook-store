import { NextResponse } from "next/server";
import { markOrderPaid } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { formatINR } from "@/lib/format";
import { sendAndLog } from "@/lib/whatsapp/send";

/** Tells a WhatsApp customer that their payment arrived. Best effort. */
async function notifyWhatsAppPaid(orderId: string) {
  if (!env.whatsappEnabled()) return;
  const { data: order } = await createAdminClient()
    .from("orders")
    .select("order_number, total_paise, status, whatsapp_wa_id")
    .eq("id", orderId)
    .maybeSingle();
  if (!order?.whatsapp_wa_id || !["paid", "processing"].includes(order.status)) return;
  await sendAndLog(
    order.whatsapp_wa_id,
    {
      kind: "text",
      text: `✅ Payment of ${formatINR(order.total_paise)} received for order *${order.order_number}*. Thank you! We're packing it now and will share tracking details here.`,
    },
    "bot",
  );
}

type PaymentEntity = {
  id: string;
  order_id: string | null;
  amount: number;
  status: string;
  method?: string;
};

// Razorpay calls this URL directly. Set it up in Razorpay -> Webhooks as
// https://www.hilookoverseas.com/api/webhooks/razorpay
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let body: {
    event?: string;
    payload?: { payment?: { entity?: PaymentEntity }; payment_link?: { entity?: { id: string } } };
  };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const db = createAdminClient();
  const eventId = request.headers.get("x-razorpay-event-id");
  if (eventId) {
    const { error } = await db.from("webhook_events").insert({ id: eventId, event: body.event ?? "unknown" });
    if (error?.code === "23505") return NextResponse.json({ ok: true, duplicate: true });
  }

  const payment = body.payload?.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ ok: true });

  try {
    if (body.event === "payment_link.paid") {
      // WhatsApp orders are paid with a Payment Link, which makes its own
      // Razorpay order. Link that order to ours, then mark it paid.
      const linkId = body.payload?.payment_link?.entity?.id;
      const { data: order } = linkId
        ? await db.from("orders").select("id").eq("razorpay_payment_link_id", linkId).maybeSingle()
        : { data: null };
      if (order) {
        await db.from("orders").update({ razorpay_order_id: payment.order_id }).eq("id", order.id).is("razorpay_order_id", null);
        const result = await markOrderPaid({
          razorpayOrderId: payment.order_id,
          razorpayPaymentId: payment.id,
          amountPaise: payment.amount,
          method: payment.method ?? null,
          source: "webhook",
        });
        if (result.orderId && !result.alreadyPaid) await notifyWhatsAppPaid(result.orderId);
      }
    } else if (body.event === "payment.captured" || body.event === "order.paid") {
      await markOrderPaid({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
        amountPaise: payment.amount,
        method: payment.method ?? null,
        source: "webhook",
      });
    } else if (body.event === "payment.failed") {
      const { data: order } = await db
        .from("orders")
        .select("id")
        .eq("razorpay_order_id", payment.order_id)
        .maybeSingle();
      await db.from("payments").upsert(
        {
          order_id: order?.id ?? null,
          razorpay_order_id: payment.order_id,
          razorpay_payment_id: payment.id,
          status: "failed",
          method: payment.method ?? null,
          amount_paise: payment.amount,
          source: "webhook",
        },
        { onConflict: "razorpay_payment_id" },
      );
      if (order) {
        await db
          .from("orders")
          .update({ status: "payment_failed" })
          .eq("id", order.id)
          .eq("status", "pending_payment");
      }
    }
  } catch (e) {
    console.error("webhook handling failed", e);
    // Let Razorpay retry later.
    if (eventId) await db.from("webhook_events").delete().eq("id", eventId);
    return NextResponse.json({ error: "Temporary failure" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
