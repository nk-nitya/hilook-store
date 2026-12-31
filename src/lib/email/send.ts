import "server-only";
import { after } from "next/server";
import { BUSINESS } from "@/lib/business";
import { env } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types";
import { customerEmail, ownerEmail, type EmailContent, type OrderEmailKind, type OwnerEmailKind } from "./order-emails";

/** Sends one email through Brevo. Never throws: an email problem must not break an order. */
async function sendEmail(to: string, content: EmailContent): Promise<void> {
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": env.brevoApiKey(), "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: { name: env.storeName(), email: env.orderEmailFrom() },
        replyTo: { name: env.storeName(), email: BUSINESS.email },
        to: [{ email: to }],
        subject: content.subject,
        htmlContent: content.html,
        textContent: content.text,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`Order email failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  } catch (e) {
    console.error("Order email failed", e);
  }
}

async function deliver(orderId: string, kinds: { customer?: OrderEmailKind; owner?: OwnerEmailKind }): Promise<void> {
  try {
    const db = createAdminClient();
    const [{ data: order }, { data: items }] = await Promise.all([
      db.from("orders").select("*").eq("id", orderId).maybeSingle<Order>(),
      db.from("order_items").select("*").eq("order_id", orderId),
    ]);
    if (!order) return;
    const shop = { name: env.storeName(), siteUrl: env.siteUrl(), email: BUSINESS.email, phone: BUSINESS.phone };
    const lines = (items ?? []) as OrderItem[];
    await Promise.all([
      kinds.customer && order.email ? sendEmail(order.email, customerEmail(kinds.customer, order, lines, shop)) : null,
      kinds.owner ? sendEmail(env.orderAlertEmail(), ownerEmail(kinds.owner, order, lines, shop)) : null,
    ]);
  } catch (e) {
    console.error("Order email failed", e);
  }
}

/**
 * Emails the customer, the shop owner or both about an order. Runs after the
 * reply is sent, so nobody waits for it. Does nothing until BREVO_API_KEY is set.
 */
export async function notifyOrder(orderId: string, kinds: { customer?: OrderEmailKind; owner?: OwnerEmailKind }): Promise<void> {
  if (!env.orderEmailsEnabled()) return;
  try {
    after(() => deliver(orderId, kinds));
  } catch {
    // Not inside a request: send it now.
    await deliver(orderId, kinds);
  }
}
