import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyMetaSignature } from "./api";
import { parseWebhook, toMetaPayload } from "./format";

describe("toMetaPayload", () => {
  it("trims buttons and list rows to WhatsApp limits", () => {
    const p = toMetaPayload("91999", {
      kind: "buttons",
      body: "x".repeat(2000),
      buttons: [1, 2, 3, 4].map((i) => ({ id: `b${i}`, title: "A very long button title here" })),
      imageUrl: "https://e.com/a.jpg",
    }) as { interactive: { body: { text: string }; header: unknown; action: { buttons: { reply: { title: string } }[] } } };
    expect(Array.from(p.interactive.body.text)).toHaveLength(1024);
    expect(p.interactive.action.buttons).toHaveLength(3);
    expect(p.interactive.action.buttons[0].reply.title.length).toBeLessThanOrEqual(20);
    expect(p.interactive.header).toEqual({ type: "image", image: { link: "https://e.com/a.jpg" } });

    const l = toMetaPayload("91999", {
      kind: "list", body: "pick", button: "Choose an option",
      rows: Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, title: "Handmade crochet bag in pink", description: "d".repeat(100) })),
    }) as { interactive: { action: { sections: { rows: { title: string; description: string }[] }[] } } };
    const rows = l.interactive.action.sections[0].rows;
    expect(rows).toHaveLength(10);
    expect(Array.from(rows[0].title).length).toBeLessThanOrEqual(24);
    expect(Array.from(rows[0].description).length).toBeLessThanOrEqual(72);
  });

  it("builds a payment link button", () => {
    expect(toMetaPayload("91999", { kind: "link", body: "Pay", label: "Pay now", url: "https://rzp.io/l/x" })).toMatchObject({
      type: "interactive",
      interactive: { type: "cta_url", action: { name: "cta_url", parameters: { display_text: "Pay now", url: "https://rzp.io/l/x" } } },
    });
  });
});

describe("parseWebhook", () => {
  const body = {
    object: "whatsapp_business_account",
    entry: [{
      changes: [{
        field: "messages",
        value: {
          metadata: { phone_number_id: "PNID" },
          contacts: [{ wa_id: "919876543210", profile: { name: "Asha" } }],
          messages: [
            { from: "919876543210", id: "m1", type: "text", text: { body: "hi" } },
            { from: "919876543210", id: "m2", type: "interactive", interactive: { type: "list_reply", list_reply: { id: "menu:shop", title: "Shop" } } },
            { from: "919876543210", id: "m3", type: "image", image: { caption: "this one" } },
          ],
          statuses: [{ id: "out1", status: "failed", errors: [{ title: "Re-engagement message", message: "more than 24 hours" }] }],
        },
      }],
    }],
  };

  it("reads texts, taps, captions and statuses", () => {
    const { messages, statuses } = parseWebhook(body, "PNID");
    expect(messages.map((m) => [m.messageId, m.text, m.replyId, m.profileName])).toEqual([
      ["m1", "hi", null, "Asha"],
      ["m2", "Shop", "menu:shop", "Asha"],
      ["m3", "this one", null, "Asha"],
    ]);
    expect(statuses[0]).toEqual({ messageId: "out1", status: "failed", error: "Re-engagement message more than 24 hours" });
  });

  it("ignores messages for another phone number", () => {
    expect(parseWebhook(body, "OTHER").messages).toHaveLength(0);
  });
});

describe("verifyMetaSignature", () => {
  it("accepts only the right signature", () => {
    const raw = '{"a":1}';
    const sig = `sha256=${crypto.createHmac("sha256", "secret").update(raw).digest("hex")}`;
    expect(verifyMetaSignature(raw, sig, "secret")).toBe(true);
    expect(verifyMetaSignature(raw, sig, "wrong")).toBe(false);
    expect(verifyMetaSignature(raw + " ", sig, "secret")).toBe(false);
    expect(verifyMetaSignature(raw, null, "secret")).toBe(false);
  });
});
