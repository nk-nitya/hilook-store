// Converts between the bot's simple message shapes and Meta's WhatsApp
// Cloud API JSON. Pure functions, so they are unit tested.

import type { Inbound, OutMessage } from "./types";

function cut(s: string, max: number): string {
  const chars = Array.from(s);
  return chars.length <= max ? s : `${chars.slice(0, max - 1).join("")}…`;
}

/** Meta's JSON for one outgoing message. Trims text to WhatsApp's length limits. */
export function toMetaPayload(to: string, m: OutMessage): Record<string, unknown> {
  const base = { messaging_product: "whatsapp", recipient_type: "individual", to };
  switch (m.kind) {
    case "text":
      return { ...base, type: "text", text: { body: cut(m.text, 4096), preview_url: true } };
    case "buttons":
      return {
        ...base,
        type: "interactive",
        interactive: {
          type: "button",
          ...(m.imageUrl ? { header: { type: "image", image: { link: m.imageUrl } } } : {}),
          body: { text: cut(m.body, 1024) },
          ...(m.footer ? { footer: { text: cut(m.footer, 60) } } : {}),
          action: {
            buttons: m.buttons.slice(0, 3).map((b) => ({ type: "reply", reply: { id: cut(b.id, 256), title: cut(b.title, 20) } })),
          },
        },
      };
    case "list":
      return {
        ...base,
        type: "interactive",
        interactive: {
          type: "list",
          body: { text: cut(m.body, 4096) },
          ...(m.footer ? { footer: { text: cut(m.footer, 60) } } : {}),
          action: {
            button: cut(m.button, 20),
            sections: [{
              title: cut(m.button, 24),
              rows: m.rows.slice(0, 10).map((r) => ({
                id: cut(r.id, 200),
                title: cut(r.title, 24),
                ...(r.description ? { description: cut(r.description, 72) } : {}),
              })),
            }],
          },
        },
      };
    case "link":
      return {
        ...base,
        type: "interactive",
        interactive: {
          type: "cta_url",
          body: { text: cut(m.body, 1024) },
          action: { name: "cta_url", parameters: { display_text: cut(m.label, 20), url: m.url } },
        },
      };
  }
}

/** A short plain-text version of a message, for the admin inbox. */
export function previewOf(m: OutMessage): string {
  switch (m.kind) {
    case "text": return m.text;
    case "buttons": return `${m.body}\n[${m.buttons.map((b) => b.title).join("] [")}]`;
    case "list": return `${m.body}\n${m.rows.map((r) => `• ${r.title}`).join("\n")}`;
    case "link": return `${m.body}\n${m.label}: ${m.url}`;
  }
}

type MetaMessage = {
  from: string;
  id: string;
  type: string;
  text?: { body?: string };
  interactive?: {
    type?: string;
    button_reply?: { id: string; title: string };
    list_reply?: { id: string; title: string };
  };
  button?: { text?: string; payload?: string };
  image?: { caption?: string };
  video?: { caption?: string };
  document?: { caption?: string; filename?: string };
  location?: { name?: string; address?: string; latitude?: number; longitude?: number };
};

export type StatusUpdate = { messageId: string; status: string; error: string | null };

/** Pulls customer messages and delivery statuses out of a webhook body. */
export function parseWebhook(body: unknown, phoneNumberId?: string): { messages: Inbound[]; statuses: StatusUpdate[] } {
  const messages: Inbound[] = [];
  const statuses: StatusUpdate[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { field?: string; value?: Record<string, unknown> }[] }[]) {
    for (const change of entry.changes ?? []) {
      const value = change.value as {
        metadata?: { phone_number_id?: string };
        contacts?: { wa_id?: string; profile?: { name?: string } }[];
        messages?: MetaMessage[];
        statuses?: { id: string; status: string; errors?: { title?: string; message?: string }[] }[];
      } | undefined;
      if (!value || change.field !== "messages") continue;
      if (phoneNumberId && value.metadata?.phone_number_id && value.metadata.phone_number_id !== phoneNumberId) continue;
      for (const m of value.messages ?? []) {
        const profileName = value.contacts?.find((c) => c.wa_id === m.from)?.profile?.name ?? null;
        let text = "";
        let replyId: string | null = null;
        if (m.type === "text") text = m.text?.body ?? "";
        else if (m.type === "interactive") {
          const r = m.interactive?.button_reply ?? m.interactive?.list_reply;
          text = r?.title ?? "";
          replyId = r?.id ?? null;
        } else if (m.type === "button") {
          text = m.button?.text ?? "";
          replyId = m.button?.payload || null;
        } else if (m.type === "location") {
          const l = m.location;
          text = [l?.name, l?.address].filter(Boolean).join(", ") || `Location ${l?.latitude},${l?.longitude}`;
        } else {
          const media = (m as Record<string, unknown>)[m.type] as { caption?: string; filename?: string } | undefined;
          text = media?.caption ?? "";
        }
        messages.push({ waId: m.from, profileName, messageId: m.id, text: text.slice(0, 4000), replyId, kind: m.type });
      }
      for (const s of value.statuses ?? []) {
        const err = s.errors?.[0];
        statuses.push({ messageId: s.id, status: s.status, error: err ? `${err.title ?? ""} ${err.message ?? ""}`.trim() : null });
      }
    }
  }
  return { messages, statuses };
}
