import "server-only";
import crypto from "node:crypto";
import { env } from "@/lib/env";
import { toMetaPayload } from "./format";
import type { OutMessage } from "./types";

export { parseWebhook, toMetaPayload, previewOf } from "./format";

/** Checks Meta's X-Hub-Signature-256 header against the raw request body. */
export function verifyMetaSignature(rawBody: string, header: string | null, appSecret = env.whatsappAppSecret()): boolean {
  if (!header?.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(header.slice(7), "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function graphUrl(path: string) {
  return `https://graph.facebook.com/${env.whatsappGraphVersion()}/${env.whatsappPhoneNumberId()}/${path}`;
}

export type SendResult = { ok: true; messageId: string | null } | { ok: false; error: string; code?: number };

/** Sends one message through the WhatsApp Cloud API. Never throws. */
export async function sendWhatsApp(to: string, message: OutMessage): Promise<SendResult> {
  try {
    const res = await fetch(graphUrl("messages"), {
      method: "POST",
      headers: { Authorization: `Bearer ${env.whatsappToken()}`, "Content-Type": "application/json" },
      body: JSON.stringify(toMetaPayload(to, message)),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as {
      messages?: { id: string }[];
      error?: { message?: string; code?: number; error_data?: { details?: string } };
    };
    if (!res.ok) {
      const e = json.error;
      return { ok: false, code: e?.code, error: `${e?.message ?? `HTTP ${res.status}`}${e?.error_data?.details ? `: ${e.error_data.details}` : ""}`.slice(0, 500) };
    }
    return { ok: true, messageId: json.messages?.[0]?.id ?? null };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Shows the blue ticks to the customer. Best effort. */
export async function markRead(messageId: string): Promise<void> {
  try {
    await fetch(graphUrl("messages"), {
      method: "POST",
      headers: { Authorization: `Bearer ${env.whatsappToken()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", status: "read", message_id: messageId }),
      cache: "no-store",
    });
  } catch {
    // Not important enough to fail on.
  }
}
