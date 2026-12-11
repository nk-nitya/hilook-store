import "server-only";
import { previewOf, sendWhatsApp, type SendResult } from "./api";
import { logMessage } from "./store";
import type { OutMessage } from "./types";

/** Sends a message and saves it in the admin inbox. */
export async function sendAndLog(waId: string, message: OutMessage, sentBy: "bot" | "admin"): Promise<SendResult> {
  const res = await sendWhatsApp(waId, message);
  try {
    await logMessage({
      waId,
      direction: "out",
      sentBy,
      waMessageId: res.ok ? res.messageId : null,
      kind: message.kind,
      body: previewOf(message),
      status: res.ok ? "sent" : "failed",
      error: res.ok ? null : res.error,
    });
  } catch (e) {
    console.error("could not log outgoing WhatsApp message", e);
  }
  if (!res.ok) console.error("WhatsApp send failed", res.error);
  return res;
}
