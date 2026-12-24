import "server-only";
import crypto from "node:crypto";
import { env } from "@/lib/env";

function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/** Creates an order on Razorpay's servers for the exact amount we calculated. */
export async function createRazorpayOrder(input: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{ id: string; amount: number; currency: string }> {
  const auth = Buffer.from(`${env.razorpayKeyId()}:${env.razorpayKeySecret()}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: input.notes,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Razorpay order failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return res.json();
}

/** Checks the signature Razorpay Checkout returns after a payment. */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const expected = crypto
    .createHmac("sha256", env.razorpayKeySecret())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqualHex(expected, signature);
}

/** Checks the X-Razorpay-Signature header on webhooks against the raw body. */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac("sha256", env.razorpayWebhookSecret())
    .update(rawBody)
    .digest("hex");
  return safeEqualHex(expected, signature);
}

/**
 * Creates a Razorpay Payment Link (used for WhatsApp orders, where there is
 * no checkout page). Razorpay sends `payment_link.paid` to our webhook.
 */
export async function createPaymentLink(input: {
  amountPaise: number;
  referenceId: string;
  description: string;
  customer: { name: string; contact: string; email?: string | null };
  notes: Record<string, string>;
  expiresInSeconds?: number;
}): Promise<{ id: string; short_url: string }> {
  const auth = Buffer.from(`${env.razorpayKeyId()}:${env.razorpayKeySecret()}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      accept_partial: false,
      reference_id: input.referenceId,
      description: input.description.slice(0, 2048),
      customer: {
        name: input.customer.name,
        contact: input.customer.contact,
        ...(input.customer.email ? { email: input.customer.email } : {}),
      },
      // We send the link on WhatsApp ourselves.
      notify: { sms: false, email: false },
      reminder_enable: false,
      expire_by: Math.floor(Date.now() / 1000) + (input.expiresInSeconds ?? 24 * 60 * 60),
      notes: input.notes,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Razorpay payment link failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return res.json();
}

type RazorpayPayment = { id: string; order_id: string | null; amount: number; currency: string; status: string; method?: string };

async function paymentApi(path: string, init?: RequestInit): Promise<RazorpayPayment> {
  const auth = Buffer.from(`${env.razorpayKeyId()}:${env.razorpayKeySecret()}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1/payments/${path}`, {
    ...init,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay payment check failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/**
 * Asks Razorpay whether the money was really collected ("captured").
 * A signature only proves the bank approved the payment. If it is approved
 * but not collected yet, we collect it here. Returns null while it is still
 * open: the webhook marks the order paid as soon as Razorpay collects it.
 */
export async function getCapturedPayment(paymentId: string, orderId: string): Promise<RazorpayPayment | null> {
  let payment = await paymentApi(encodeURIComponent(paymentId));
  if (payment.order_id !== orderId || payment.currency !== "INR") throw new Error("Razorpay payment does not belong to this order");
  if (payment.status === "authorized") {
    payment = await paymentApi(`${encodeURIComponent(paymentId)}/capture`, {
      method: "POST",
      body: JSON.stringify({ amount: payment.amount, currency: "INR" }),
    });
  }
  return payment.status === "captured" ? payment : null;
}
