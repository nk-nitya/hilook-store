import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/server";
import { markRead, parseWebhook, verifyMetaSignature } from "@/lib/whatsapp/api";
import { handleInbound } from "@/lib/whatsapp/bot";
import { sendAndLog } from "@/lib/whatsapp/send";
import { createBotStore, loadContact, logMessage, saveContact } from "@/lib/whatsapp/store";

// Meta calls this URL. Set it in the Meta app: WhatsApp -> Configuration ->
// Webhook, as https://www.hilookoverseas.com/api/webhooks/whatsapp
export const maxDuration = 30;

/** Meta checks the URL once with a GET when you save the webhook. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge") ?? "";
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token === expected) {
    return new NextResponse(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  if (!env.whatsappEnabled() || !process.env.WHATSAPP_APP_SECRET) {
    return NextResponse.json({ error: "WhatsApp is not set up" }, { status: 503 });
  }
  const raw = await request.text();
  if (!verifyMetaSignature(raw, request.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { messages, statuses } = parseWebhook(body, env.whatsappPhoneNumberId());
  const db = createAdminClient();

  for (const s of statuses) {
    await db.from("whatsapp_messages").update({ status: s.status, error: s.error }).eq("wa_message_id", s.messageId);
  }

  for (const msg of messages) {
    try {
      const contact = await loadContact(msg.waId, msg.profileName);
      const isNew = await logMessage({
        waId: msg.waId,
        direction: "in",
        sentBy: "customer",
        waMessageId: msg.messageId,
        kind: msg.kind,
        body: msg.text || `[${msg.kind}]`,
      });
      if (!isNew) continue; // Meta sent this one before.
      void markRead(msg.messageId);

      // Stop runaway loops or spam: at most 40 bot replies a minute per number.
      if (!(await rateLimit("whatsapp", 40, 60, msg.waId))) continue;

      const replies = await handleInbound(contact, msg, createBotStore());
      if (contact.humanMode) contact.needsReply = true;
      await saveContact(contact);
      for (const reply of replies) await sendAndLog(msg.waId, reply, "bot");
    } catch (e) {
      // Reply 200 anyway: a retry would not help and Meta would resend everything.
      console.error("WhatsApp message handling failed", e);
      await sendAndLog(msg.waId, { kind: "text", text: "Sorry, something went wrong on our side. Please type MENU to try again." }, "bot").catch(() => {});
    }
  }
  return NextResponse.json({ ok: true });
}
